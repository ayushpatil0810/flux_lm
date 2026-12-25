import { Pool } from "pg";
import { type ModelMessage } from "ai";
import { RECENT_MESSAGE_WINDOW } from "@/lib/constants";
import { env } from "@/lib/env";
import { logger } from "@/lib/logger";
import { pool } from "@/server/db";
import type { CitationMetadata } from "@/server/db/schema/types";
import { ApiError } from "@/server/utils/api-error";
import { ConversationRepository } from "../conversation/conversation.repository";
import { SourceRepository } from "../source/source.repository";
import { createChatResponse } from "./chat-stream";
import { researchCheckpointer } from "./research-checkpoint";
import { citationsForAnswer } from "./research-evidence";
import {
  createResearchGraph,
  isConversational,
  RESEARCH_RECURSION_LIMIT,
  RESEARCH_TIMEOUT_MS,
} from "./research-graph";
import { researchProviders } from "./research-providers";
import type { ResearchState } from "./research-state";
import type { ChatEvent } from "@/lib/api/chat-events";

const log = logger.child({ module: "ResearchChat" });
const checkpointer = researchCheckpointer(pool);
// Keep long-lived run locks separate from the connections used to save checkpoints and messages.
const lockPool = new Pool({
  connectionString: env.DATABASE_URL,
  max: 8,
  connectionTimeoutMillis: 5000,
});

function fitHistory(
  messages: Awaited<ReturnType<typeof ConversationRepository.findMessages>>,
): ModelMessage[] {
  let remaining = 10_000;
  const history: ModelMessage[] = [];
  for (const message of [...messages].reverse()) {
    const content = message.content.slice(0, Math.min(remaining, 2500));
    if (!content) break;
    history.push({
      role: message.role === "USER" ? "user" : "assistant",
      content,
    });
    remaining -= content.length;
  }
  return history.reverse();
}

export function createResearchChatResponse(input: {
  workspaceId: string;
  userId: string;
  conversationId: string;
  summary: string | null;
  turn: { id: string; content: string };
  model: ResearchState["model"];
  webSearch: boolean;
  sourceIds?: string[];
  resume: boolean;
  events: boolean;
  signal: AbortSignal;
  persist(text: string, citations: CitationMetadata[]): Promise<void>;
}) {
  const threadId = input.turn.id;
  const clear = async () => {
    try {
      await checkpointer.deleteThread(threadId);
    } catch (error) {
      log.warn(
        {
          threadId,
          errorName: error instanceof Error ? error.name : "UnknownError",
        },
        "Checkpoint cleanup failed",
      );
    }
  };

  return createChatResponse({
    conversationId: input.conversationId,
    runId: threadId,
    signal: input.signal,
    events: input.events,
    messageForError(error) {
      const errorName = error instanceof Error ? error.name : "UnknownError";
      log.warn(
        {
          threadId,
          errorName,
          statusCode: error instanceof ApiError ? error.statusCode : undefined,
        },
        "Research reply failed",
      );
      if (error instanceof ApiError) return error.message;
      if (errorName === "TimeoutError")
        return "Research ran out of time. Try again to continue.";
      return "The reply could not finish. Try again to continue.";
    },
    async run(cancelled, send) {
      const signal = AbortSignal.any([
        cancelled,
        AbortSignal.timeout(RESEARCH_TIMEOUT_MS),
      ]);
      const started = performance.now();
      const client = await lockPool.connect();
      let snapshot: Partial<ResearchState> = {};
      let partial = "";
      let locked = false;
      try {
        await client.query("BEGIN");
        const { rows } = await client.query<{ acquired: boolean }>(
          "SELECT pg_try_advisory_xact_lock(hashtextextended($1, 0)) AS acquired",
          [`flux-research:${threadId}`],
        );
        locked = rows[0].acquired;
        if (!locked)
          throw new ApiError(
            409,
            "This reply is already generating. Try again shortly.",
          );
        signal.throwIfAborted();

        if (input.resume) {
          const completed = await ConversationRepository.findMessage(
            input.conversationId,
            `reply-${threadId}`,
            "ASSISTANT",
          );
          if (completed) {
            send({ type: "text", text: completed.content });
            await clear();
            return;
          }
        }

        // Resume with the original selection even if the composer has since changed.
        const savedIds = input.resume && threadId.startsWith("focus-")
          ? (await checkpointer.get({ configurable: { thread_id: threadId } }))?.channel_values.sourceIds
          : undefined;
        const sourceIds = input.resume ? (Array.isArray(savedIds) ? savedIds : undefined) : input.sourceIds;
        if (threadId.startsWith("focus-") && !sourceIds?.length) {
          throw ApiError.badRequest("Select your sources and send the question again.");
        }
        const [history, inventory] = await Promise.all([
          sourceIds ? [] : ConversationRepository.findMessages(
            input.conversationId,
            RECENT_MESSAGE_WINDOW,
            threadId,
          ),
          !sourceIds && isConversational(input.turn.content)
            ? []
            : SourceRepository.listReadyIdentities(input.workspaceId),
        ]);
        signal.throwIfAborted();
        const sources = sourceIds ? inventory.filter((source) => sourceIds.includes(source.id)) : inventory;
        if (sourceIds && sources.length !== sourceIds.length) {
          throw ApiError.badRequest("A selected source is unavailable. Check your selection and try again.");
        }
        const deps = researchProviders({
          ...input,
          sourceIds,
          summary: sourceIds ? null : input.summary,
          history: fitHistory(history),
          sources,
        });
        const graph = createResearchGraph(deps, checkpointer);
        const config = {
          configurable: { thread_id: threadId },
          recursionLimit: RESEARCH_RECURSION_LIMIT,
          signal,
          durability: "sync" as const,
        };
        const stored = input.resume ? await graph.getState(config) : undefined;
        const usableEvidence = (state: Partial<ResearchState>) =>
          (state.evidence ?? []).filter(
            (item) =>
              item.kind === "web" || deps.readySourceIds.has(item.sourceId),
          );

        // A process can exit after the final checkpoint and before inserting the message.
        const saved = stored?.values as Partial<ResearchState> | undefined;
        if (
          saved?.answer &&
          usableEvidence(saved).length === (saved.evidence?.length ?? 0)
        ) {
          snapshot = saved;
          send({ type: "text", text: saved.answer.text });
        } else {
          if (saved?.answer) await clear();
          const stream = await graph.stream(
            stored?.next.length
              ? null
              : {
                  question: input.turn.content,
                  model: saved?.model ?? input.model,
                  sourceIds,
                  webSearch: sourceIds ? false : saved?.webSearch ?? input.webSearch,
                },
            { ...config, streamMode: ["custom", "values"] },
          );

          for await (const [mode, value] of stream) {
            signal.throwIfAborted();
            if (mode === "values") {
              snapshot = value as Partial<ResearchState>;
            } else if (mode === "custom") {
              const event = value as ChatEvent;
              if (event.type === "text") partial += event.text;
              send(event);
            }
          }
        }

        signal.throwIfAborted();
        if (!snapshot.answer) throw new Error("Research graph did not finish");
        await input.persist(
          snapshot.answer.text,
          citationsForAnswer(usableEvidence(snapshot), snapshot.answer.ids, snapshot.assessment),
        );
        await clear();
        log.info(
          {
            threadId,
            route: snapshot.plan?.route,
            durationMs: Math.round(performance.now() - started),
            rounds: snapshot.round,
            retrievalCalls: snapshot.attempted?.length,
            citations: snapshot.answer.ids.length,
          },
          "Research reply completed",
        );
      } catch (error) {
        if (locked && cancelled.aborted && partial.trim()) {
          try {
            const ids = [...partial.matchAll(/\[(W?\d+)\]/g)].map(
              (match) => match[1],
            );
            await input.persist(
              partial.trim(),
              citationsForAnswer(snapshot.evidence ?? [], ids),
            );
            await clear();
          } catch (persistError) {
            log.warn(
              {
                threadId,
                errorName:
                  persistError instanceof Error
                    ? persistError.name
                    : "UnknownError",
              },
              "Partial reply could not be saved",
            );
          }
        }
        throw signal.aborted ? signal.reason : error;
      } finally {
        try {
          await client.query("ROLLBACK");
          client.release();
        } catch {
          client.release(true);
        }
      }
    },
  });
}
