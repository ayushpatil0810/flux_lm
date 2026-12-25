import {
  END,
  START,
  StateGraph,
  type BaseCheckpointSaver,
} from "@langchain/langgraph";
import type { ChatEvent, ChatProgress } from "@/lib/api/chat-events";
import {
  MAX_EVIDENCE,
  MAX_ROUNDS,
  ResearchState,
  assessmentSchema,
  planSchema,
  type Assessment,
  type Evidence,
  type EvidenceResult,
  type Plan,
  type Task,
} from "./research-state";
import {
  collectEvidence,
  createCitationFilter,
  selectTasks,
  taskKey,
  verifyAssessment,
} from "./research-evidence";

export const RESEARCH_RECURSION_LIMIT = 12;
export const RESEARCH_TIMEOUT_MS = 90_000;
const uninterrupted = new AbortController().signal;

export const isConversational = (text: string) =>
  /^(?:hi(?: there)?|hey(?: there)?|hello(?: there)?|good (?:morning|afternoon|evening)|thanks(?: so much)?|thank you(?: very much)?|how are you|what can you do|okay|got it|bye)[?!.\s]*$/i.test(
    text,
  );

export interface ResearchDependencies {
  readySourceIds: ReadonlySet<string>;
  webAvailable: boolean;
  plan(state: ResearchState, signal: AbortSignal): Promise<Plan>;
  retrieve(task: Task, signal: AbortSignal): Promise<EvidenceResult[]>;
  assess(state: ResearchState, signal: AbortSignal): Promise<Assessment>;
  answer(
    state: ResearchState,
    evidence: Evidence[],
    signal: AbortSignal,
  ): AsyncIterable<string>;
  onFailure?(stage: string, error: unknown): void;
}

export async function withinBudget<T>(
  signal: AbortSignal,
  timeoutMs: number,
  run: (signal: AbortSignal) => Promise<T>,
): Promise<T> {
  const child = AbortSignal.any([signal, AbortSignal.timeout(timeoutMs)]);
  child.throwIfAborted();
  let rejectOnAbort: () => void = () => {};
  const aborted = new Promise<never>((_, reject) => {
    rejectOnAbort = () => reject(child.reason);
    child.addEventListener("abort", rejectOnAbort, { once: true });
  });
  try {
    return await Promise.race([run(child), aborted]);
  } finally {
    child.removeEventListener("abort", rejectOnAbort);
  }
}

export function createResearchGraph(
  deps: ResearchDependencies,
  checkpointer?: BaseCheckpointSaver,
) {
  const allowed = (tasks: Task[], state: ResearchState) =>
    selectTasks(tasks, state, deps.readySourceIds, deps.webAvailable);
  const availableEvidence = (state: ResearchState) =>
    state.evidence.filter((item) =>
      item.kind === "workspace"
        ? deps.readySourceIds.has(item.sourceId)
        : state.webSearch,
    );
  const progress = (
    write: ((event: ChatEvent) => void) | undefined,
    stage: ChatProgress,
  ) => write?.({ type: "progress", stage });

  return new StateGraph(ResearchState)
    .addNode("planResearch", async (state, config) => {
      const signal = config.signal ?? uninterrupted;
      const direct = {
        route: "direct",
        objective: state.question.slice(0, 600),
        tasks: [],
      } satisfies Plan;
      const canWeb = state.webSearch && deps.webAvailable;
      if (
        (!state.sourceIds && isConversational(state.question)) ||
        (!deps.readySourceIds.size && !canWeb)
      ) {
        return { plan: direct };
      }

      progress(config.writer, "planning");
      const workspaceTask: Task = {
        kind: "workspace",
        query: state.question.slice(0, 600),
        sourceIds: [],
      };
      const publicQuery =
        state.question.length > 600
          ? state.question.slice(0, 600).replace(/\S+$/, "").trimEnd()
          : state.question;
      const webTask: Task = { kind: "web", query: publicQuery, sourceIds: [] };
      const fallbackTasks: Task[] = deps.readySourceIds.size
        ? [workspaceTask]
        : [];
      if (
        canWeb &&
        publicQuery &&
        (!fallbackTasks.length ||
          /\b(?:latest|today|current|web|recent)\b/i.test(state.question))
      ) {
        fallbackTasks.push(webTask);
      }
      let plan: Plan;
      try {
        plan = planSchema.parse(
          await withinBudget(signal, 10_000, (child) =>
            deps.plan(state, child),
          ),
        );
      } catch (error) {
        signal.throwIfAborted();
        deps.onFailure?.("plan", error);
        plan = {
          ...direct,
          route: deps.readySourceIds.size ? "workspace" : "web",
          tasks: fallbackTasks,
        };
      }

      if (state.sourceIds && (plan.route === "direct" || plan.route === "web")) {
        plan = { ...plan, route: "workspace", tasks: [workspaceTask] };
      }
      if (plan.route === "direct") return { plan };
      const proposed = plan.tasks.filter(
        (task) => plan.route === "research" || task.kind === plan.route,
      );
      const tasks = allowed(proposed, state);
      // A malformed or over-specific plan can still use the original user question.
      if (
        !tasks.length &&
        plan.route === "workspace" &&
        deps.readySourceIds.size
      ) {
        tasks.push(workspaceTask);
      }
      if (!tasks.length && plan.route === "web" && canWeb && publicQuery) {
        tasks.push(webTask);
      }
      return { plan, pending: tasks };
    })
    .addNode("retrieve", async (state, config) => {
      const signal = config.signal ?? uninterrupted;
      const pending = allowed(state.pending, state);
      const kinds = new Set(pending.map((task) => task.kind));
      if (state.round > 0) progress(config.writer, "refining");
      if (pending.length)
        progress(
          config.writer,
          kinds.size > 1 ? "sources" : kinds.has("web") ? "web" : "workspace",
        );
      const results = await Promise.allSettled(
        pending.map((task) =>
          withinBudget(signal, 14_000, (child) => deps.retrieve(task, child)),
        ),
      );
      signal.throwIfAborted();
      const batches: EvidenceResult[][] = [];
      const failures = new Set(state.failures);
      results.forEach((result, index) => {
        const { kind, sourceIds } = pending[index];
        if (result.status === "fulfilled") {
          batches.push(
            result.value
              .filter(
                (item) =>
                  item.kind === kind &&
                  (kind === "web" ||
                    (deps.readySourceIds.has(item.sourceId) &&
                      (!sourceIds.length ||
                        sourceIds.includes(item.sourceId)))),
              )
              .slice(0, 4),
          );
        } else {
          failures.add(kind);
          deps.onFailure?.(kind, result.reason);
        }
      });
      return {
        evidence: collectEvidence(state.evidence, batches),
        failures: [...failures],
        attempted: [...state.attempted, ...pending.map(taskKey)],
        round: state.round + 1,
      };
    })
    .addNode("evaluate", async (state, config) => {
      const signal = config.signal ?? uninterrupted;
      progress(config.writer, "evaluating");
      const evidence = availableEvidence(state);
      try {
        const assessment = assessmentSchema.parse(
          await withinBudget(signal, 11_000, (child) =>
            deps.assess({ ...state, evidence }, child),
          ),
        );
        const verified = verifyAssessment(assessment, evidence);
        const canRefine =
          state.round < MAX_ROUNDS && state.evidence.length < MAX_EVIDENCE;
        const hasGaps =
          verified.gaps.length ||
          !verified.findings.length ||
          verified.conflicts.length;
        return {
          assessment: verified,
          pending:
            canRefine && hasGaps ? allowed(verified.followups, state) : [],
        };
      } catch (error) {
        signal.throwIfAborted();
        deps.onFailure?.("evaluate", error);
        return { pending: [] };
      }
    })
    .addNode("writeAnswer", async (state, config) => {
      const signal = config.signal ?? uninterrupted;
      progress(config.writer, "writing");
      const available = availableEvidence(state);
      const assessment =
        state.assessment && verifyAssessment(state.assessment, available);
      const supportedIds =
        assessment &&
        new Set([
          ...assessment.findings.flatMap((finding) =>
            finding.support.map((support) => support.id),
          ),
          ...assessment.conflicts.flatMap((conflict) =>
            conflict.support.map((support) => support.id),
          ),
        ]);
      const evidence = supportedIds
        ? available.filter((item) => supportedIds.has(item.id))
        : available;
      const filter = createCitationFilter(evidence);
      const research = state.plan?.route !== "direct";
      const insufficient = "I couldn't verify an answer in the selected sources.";
      // Hold focused replies until at least one verified citation survives filtering.
      let text = "";
      const emit = (fragment: string) => {
        if (!fragment) return;
        text += fragment;
        if (!state.sourceIds) config.writer?.({ type: "text", text: fragment } satisfies ChatEvent);
      };
      if (state.sourceIds && (!assessment || !evidence.length)) {
        const message = state.failures.length || !assessment
          ? "I couldn't check the selected sources. Please try again."
          : insufficient;
        config.writer?.({ type: "text", text: message } satisfies ChatEvent);
        return { answer: { text: message, ids: [] } };
      }
      for await (const chunk of deps.answer(
        { ...state, assessment },
        evidence,
        signal,
      )) {
        signal.throwIfAborted();
        emit(research ? filter.write(chunk) : chunk);
      }
      if (research) emit(filter.write("", true));
      if (state.sourceIds) {
        if (!filter.ids.size) text = insufficient;
        config.writer?.({ type: "text", text } satisfies ChatEvent);
      }
      if (!text.trim()) throw new Error("The model returned no answer");
      return { answer: { text: text.trim(), ids: [...filter.ids] } };
    })
    .addEdge(START, "planResearch")
    .addConditionalEdges("planResearch", (state) =>
      state.pending.length ? "retrieve" : "writeAnswer",
    )
    .addEdge("retrieve", "evaluate")
    .addConditionalEdges("evaluate", (state) =>
      state.pending.length ? "retrieve" : "writeAnswer",
    )
    .addEdge("writeAnswer", END)
    .compile({ checkpointer });
}
