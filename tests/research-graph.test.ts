import { describe, expect, test } from "bun:test";
import { MemorySaver } from "@langchain/langgraph";
import { CHAT_MODEL } from "@/lib/constants";
import {
  citationsForAnswer,
  publicSourceUrl,
} from "@/server/modules/chat/research-evidence";
import {
  createResearchGraph,
  RESEARCH_RECURSION_LIMIT,
  withinBudget,
  type ResearchDependencies,
} from "@/server/modules/chat/research-graph";
import type {
  Assessment,
  EvidenceResult,
  Task,
} from "@/server/modules/chat/research-state";

const initial = {
  question: "Compare emissions in the baseline and final reports.",
  model: CHAT_MODEL,
  webSearch: false,
} as const;
const firstText = "The baseline report measured emissions at 20 metric tonnes.";
const secondText = "The final report measured emissions at 30 metric tonnes.";

function chunk(sourceId: string, text: string): EvidenceResult {
  return {
    sourceId,
    text,
    sourceTitle: sourceId,
    sourceType: "PDF",
    kind: "workspace",
    chunkId: sourceId,
    chunkIndex: 0,
    page: 2,
  };
}

function workspace(query: string, ...sourceIds: string[]): Task {
  return { kind: "workspace", query, sourceIds };
}

const emptyAssessment: Assessment = {
  findings: [],
  conflicts: [],
  gaps: [],
  followups: [],
};

function deps(
  overrides: Partial<ResearchDependencies> = {},
): ResearchDependencies {
  return {
    readySourceIds: new Set(["baseline", "final"]),
    webAvailable: true,
    plan: async (state) => ({
      route: "workspace",
      objective: state.question,
      tasks: [workspace("emissions", "baseline")],
    }),
    retrieve: async () => [chunk("baseline", firstText)],
    assess: async () => ({
      ...emptyAssessment,
      findings: [
        { claim: "20 metric tonnes", support: [{ id: "1", quote: firstText }] },
      ],
    }),
    async *answer() {
      yield "Emissions were 20 tonnes [1].";
    },
    ...overrides,
  };
}

describe("research graph", () => {
  test("answers a greeting in one model call with no planning or tools", async () => {
    const calls: string[] = [];
    const graph = createResearchGraph(
      deps({
        async plan() {
          throw new Error("unexpected plan");
        },
        async retrieve() {
          calls.push("retrieval");
          return [];
        },
        async assess() {
          calls.push("assessment");
          return emptyAssessment;
        },
        async *answer() {
          calls.push("answer");
          yield "Hello!";
        },
      }),
    );

    const result = await graph.invoke({ ...initial, question: "Hello!" });
    expect(result.plan?.route).toBe("direct");
    expect(result.answer).toEqual({ text: "Hello!", ids: [] });
    expect(calls).toEqual(["answer"]);
  });

  test("routes a general question directly and a follow-up into scoped workspace retrieval", async () => {
    const calls: Task[] = [];
    const graph = createResearchGraph(
      deps({
        async plan(state) {
          return state.question === "What about its emissions?"
            ? {
                route: "workspace",
                objective: "Baseline emissions",
                tasks: [workspace("baseline emissions", "baseline")],
              }
            : { route: "direct", objective: state.question, tasks: [] };
        },
        async retrieve(task) {
          calls.push(task);
          return [
            chunk("baseline", firstText),
            chunk("final", secondText),
            chunk("other-workspace", firstText),
          ];
        },
      }),
    );
    expect(
      (await graph.invoke({ ...initial, question: "How do I write a haiku?" }))
        .plan?.route,
    ).toBe("direct");
    const result = await graph.invoke({
      ...initial,
      question: "What about its emissions?",
    });
    expect(calls).toEqual([workspace("baseline emissions", "baseline")]);
    expect(
      citationsForAnswer(result.evidence, result.answer!.ids)[0],
    ).toMatchObject({
      label: "1",
      sourceId: "baseline",
      page: 2,
      excerpt: firstText,
    });
    expect(result.evidence).toHaveLength(1);
  });

  test("fans out independent queries, preserves both sides of a conflict, and refines once", async () => {
    const calls: string[] = [];
    const firstRound = Promise.withResolvers<void>();
    const graph = createResearchGraph(
      deps({
        async plan() {
          return {
            route: "research",
            objective: "Compare emissions",
            tasks: [
              workspace("baseline emissions", "baseline"),
              workspace("final emissions", "final"),
            ],
          };
        },
        async retrieve(task) {
          calls.push(task.query);
          if (calls.length === 2) firstRound.resolve();
          await firstRound.promise;
          return task.sourceIds[0] === "baseline"
            ? [chunk("baseline", firstText)]
            : [chunk("final", secondText)];
        },
        async assess() {
          return {
            findings: [
              {
                claim: "Baseline was 20 tonnes",
                support: [{ id: "1", quote: firstText }],
              },
              {
                claim: "Fabricated finding",
                support: [
                  { id: "2", quote: "This fabricated quote never occurred." },
                ],
              },
            ],
            conflicts: [
              {
                description: "Reported values differ",
                support: [
                  { id: "1", quote: firstText },
                  { id: "2", quote: secondText },
                ],
              },
            ],
            gaps: ["Check whether the measurements used the same method."],
            followups: [
              workspace(" BASELINE EMISSIONS ", "baseline"),
              workspace("measurement method", "final"),
            ],
          };
        },
        async *answer(state) {
          expect(
            state.assessment?.findings.map((finding) => finding.claim),
          ).toEqual(["Baseline was 20 tonnes"]);
          expect(state.assessment?.conflicts).toHaveLength(1);
          yield "The reports differ [";
          yield "1";
          yield "](https://fabricated.example/source), [2]. No comparable method [999].";
        },
      }),
    );
    const graphStream = await graph.stream(initial, {
      streamMode: ["custom", "values"],
      recursionLimit: RESEARCH_RECURSION_LIMIT,
    });
    const stages: string[] = [];
    let answer: unknown;
    for await (const [mode, value] of graphStream) {
      if (mode === "custom" && value.type === "progress")
        stages.push(value.stage);
      if (mode === "values") answer = value.answer;
    }
    expect(calls).toEqual([
      "baseline emissions",
      "final emissions",
      "measurement method",
    ]);
    expect(stages).toEqual([
      "planning",
      "workspace",
      "evaluating",
      "refining",
      "workspace",
      "evaluating",
      "writing",
    ]);
    expect(answer).toEqual({
      text: "The reports differ [1], [2]. No comparable method .",
      ids: ["1", "2"],
    });
  });

  test("limits web searches to opted-in queries derived from the current question", async () => {
    const tasks: Task[] = [];
    const url = "https://example.org/report";
    const graph = createResearchGraph(
      deps({
        async plan() {
          return {
            route: "research",
            objective: "Public report",
            tasks: [
              {
                kind: "web",
                query: "private workspace acronym",
                sourceIds: [],
              },
              {
                kind: "web",
                query: "latest emissions report",
                sourceIds: ["baseline"],
              },
            ],
          };
        },
        async retrieve(task) {
          tasks.push(task);
          return [{ ...chunk(url, firstText), kind: "web", url }];
        },
        async assess() {
          return {
            ...emptyAssessment,
            findings: [
              {
                claim: "20 metric tonnes",
                support: [{ id: "W1", quote: firstText }],
              },
            ],
          };
        },
        async *answer() {
          yield "The public report gives 20 tonnes [W1].";
        },
      }),
    );
    const question = "Find the latest emissions report.";
    const withoutWeb = await graph.invoke({ ...initial, question });
    expect(withoutWeb.answer?.ids).toEqual([]);
    const withWeb = await graph.invoke({
      ...initial,
      question,
      webSearch: true,
    });
    expect(tasks).toEqual([
      { kind: "web", query: "latest emissions report", sourceIds: [] },
    ]);
    expect(
      citationsForAnswer(withWeb.evidence, withWeb.answer!.ids)[0],
    ).toMatchObject({ label: "W1", url });
    expect(publicSourceUrl("javascript:alert(1)")).toBeUndefined();
    expect(publicSourceUrl("https://user:pw@example.org")).toBeUndefined();
  });

  test("reports insufficient evidence and bounds additional research when a tool fails", async () => {
    const calls: Task[] = [];
    const graph = createResearchGraph(
      deps({
        async retrieve(task) {
          calls.push(task);
          throw new Error("Pinecone unavailable");
        },
        async assess() {
          return {
            ...emptyAssessment,
            gaps: ["No source evidence"],
            followups: [workspace("alternative wording")],
          };
        },
        async *answer(state, evidence) {
          expect(state.failures).toEqual(["workspace"]);
          expect(evidence).toEqual([]);
          yield "I could not verify the figures.";
        },
      }),
    );
    const result = await graph.invoke(initial);
    expect(result.round).toBe(2);
    expect(calls).toHaveLength(2);
    expect(result.answer?.ids).toEqual([]);
  });

  test("continues with available evidence when a parallel search and the evaluator fail", async () => {
    const graph = createResearchGraph(
      deps({
        async plan() {
          return {
            route: "research",
            objective: "Compare",
            tasks: [workspace("one"), workspace("two")],
          };
        },
        async retrieve({ query }) {
          if (query === "two") throw new Error("unavailable");
          return [chunk("baseline", firstText)];
        },
        async assess() {
          return null as unknown as Assessment;
        },
      }),
    );
    const result = await graph.invoke(initial);
    expect(result.failures).toEqual(["workspace"]);
    expect(result.answer?.ids).toEqual(["1"]);
    expect(result.round).toBe(1);
  });

  test("resumes after a failed answer using completed checkpoints and isolates other threads", async () => {
    const saver = new MemorySaver();
    const calls: string[] = [];
    const config = {
      configurable: { thread_id: "turn-one" },
      durability: "sync" as const,
    };
    const graph = createResearchGraph(
      deps({
        async retrieve() {
          calls.push("retrieval");
          return [chunk("baseline", firstText)];
        },
        async *answer() {
          throw new Error("provider unavailable");
        },
      }),
      saver,
    );
    await expect(graph.invoke(initial, config)).rejects.toThrow(
      "provider unavailable",
    );
    expect((await graph.getState(config)).next).toEqual(["writeAnswer"]);
    expect(
      (await graph.getState({ configurable: { thread_id: "turn-two" } }))
        .values,
    ).toEqual({});
    const recovered = createResearchGraph(
      deps({
        async retrieve() {
          calls.push("repeated retrieval");
          return [];
        },
      }),
      saver,
    );
    expect((await recovered.invoke(null, config)).answer?.ids).toEqual(["1"]);
    expect(calls).toEqual(["retrieval"]);
  });

  test("cancels active retrieval without synthesizing and bounds a slow integration", async () => {
    const controller = new AbortController();
    const started = Promise.withResolvers<void>();
    const graph = createResearchGraph(
      deps({
        async retrieve(_task, signal) {
          started.resolve();
          return new Promise((_, reject) =>
            signal.addEventListener("abort", () => reject(signal.reason), {
              once: true,
            }),
          );
        },
        async *answer() {
          throw new Error("should not synthesize after Stop");
        },
      }),
    );
    const running = graph.invoke(initial, { signal: controller.signal });
    await started.promise;
    controller.abort(new Error("user stopped"));
    await expect(running).rejects.toThrow();
    const timed = withinBudget(
      new AbortController().signal,
      5,
      () => new Promise<void>((resolve) => setTimeout(resolve, 25)),
    );
    await expect(timed).rejects.toThrow();
  });
});

describe("focused research", () => {
  test("forces retrieval and rejects unrelated results even for a direct plan", async () => {
    const graph = createResearchGraph(deps({
      readySourceIds: new Set(["baseline"]),
      webAvailable: false,
      plan: async () => ({ route: "direct", objective: "Explain", tasks: [] }),
      retrieve: async () => [chunk("final", secondText), chunk("baseline", firstText)],
    }));
    const result = await graph.invoke({ ...initial, sourceIds: ["baseline"] });
    expect(result.evidence.map((item) => item.sourceId)).toEqual(["baseline"]);
    expect(result.answer?.ids).toEqual(["1"]);
  });

  test("withholds an answer when all citation labels are fabricated", async () => {
    const graph = createResearchGraph(deps({
      async *answer() { yield "Unsupported claim [99]."; },
    }));
    const result = await graph.invoke({ ...initial, sourceIds: ["baseline"] });
    expect(result.answer?.text).toContain("couldn't verify");
    expect(result.answer?.ids).toEqual([]);
  });

  test("opens the transcript near the evidence and prefers the verified quote", () => {
    const evidence = { ...chunk("video", "[01:12:18] " + firstText), sourceType: "YOUTUBE", id: "1" };
    const citations = citationsForAnswer([evidence], ["1", "99"], {
      ...emptyAssessment,
      findings: [{ claim: "20 tonnes", support: [{ id: "1", quote: firstText }] }],
    });
    expect(citations).toHaveLength(1);
    expect(citations[0]).toMatchObject({ timestamp: "01:12:18", excerpt: firstText });
  });
});
