import { expect, mock, test } from "bun:test";
import { env as runtimeEnv } from "node:process";
import { Pool } from "pg";
import type { ResearchDependencies } from "@/server/modules/chat/research-graph";

const testUrl = runtimeEnv.FLUX_TEST_RESEARCH_DATABASE_URL;

// Run this file by itself against a disposable database prepared with db:push and db:research.
if (testUrl) {
  const url = new URL(testUrl);
  if (
    !["localhost", "127.0.0.1", "[::1]"].includes(url.hostname) ||
    !url.pathname.endsWith("_test")
  ) {
    throw new Error(
      "The research integration test requires a local disposable database ending in _test",
    );
  }

  test("persists, resumes and isolates research turns on real PostgreSQL", async () => {
    const pool = new Pool({ connectionString: testUrl });
    const userId = crypto.randomUUID();
    const otherUserId = crypto.randomUUID();
    const workspaceId = crypto.randomUUID();
    const otherWorkspaceId = crypto.randomUUID();
    const sourceId = crypto.randomUUID();
    const excerpt = "The report measured emissions at 20 metric tonnes.";
    const resumeStarted = Promise.withResolvers<void>();
    const resumeGate = Promise.withResolvers<void>();
    let fail = true;
    let pause = false;
    let stopAfterDelta = false;
    let retrievalCalls = 0;
    let planCalls = 0;

    mock.module("server-only", () => ({}));
    mock.module("@/lib/env", () => ({
      env: {
        NODE_ENV: "test",
        DATABASE_URL: testUrl,
        BETTER_AUTH_SECRET: "research-test-secret-at-least-32-characters",
        BETTER_AUTH_URL: "http://localhost:3000",
      },
    }));
    mock.module("@/server/modules/chat/research-providers", () => ({
      researchProviders: (input: {
        sources: { id: string }[];
      }): ResearchDependencies => ({
        readySourceIds: new Set(input.sources.map((source) => source.id)),
        webAvailable: false,
        async plan() {
          planCalls++;
          return {
            route: "workspace",
            objective: "Check emissions",
            tasks: [
              { kind: "workspace", query: "emissions", sourceIds: [sourceId] },
            ],
          };
        },
        async retrieve() {
          retrievalCalls++;
          return [
            {
              kind: "workspace",
              sourceId,
              sourceTitle: "Test report",
              sourceType: "PDF",
              chunkId: "test-chunk",
              chunkIndex: 0,
              page: 3,
              text: excerpt,
            },
          ];
        },
        async assess() {
          return {
            findings: [
              {
                claim: "20 metric tonnes",
                support: [{ id: "1", quote: excerpt }],
              },
            ],
            conflicts: [],
            gaps: [],
            followups: [],
          };
        },
        async *answer(_state, _evidence, signal) {
          if (fail) throw new Error("private provider error");
          if (stopAfterDelta) {
            yield "The report measured 20 tonnes [1]. ";
            if (!signal.aborted) {
              await new Promise<void>((resolve) =>
                signal.addEventListener("abort", () => resolve(), {
                  once: true,
                }),
              );
            }
            return;
          }
          if (pause) {
            resumeStarted.resolve();
            await resumeGate.promise;
          }
          yield "The report measured 20 tonnes [1].";
        },
      }),
    }));

    try {
      await pool.query(
        'INSERT INTO "user" (id, name, email) VALUES ($1, $1, $1), ($2, $2, $2)',
        [userId, otherUserId],
      );
      await pool.query(
        "INSERT INTO workspace (id, user_id, title) VALUES ($1, $3, 'Test'), ($2, $3, 'Other')",
        [workspaceId, otherWorkspaceId, userId],
      );
      await pool.query(
        "INSERT INTO source (id, workspace_id, title, type, status) VALUES ($1, $2, 'Test report', 'PDF', 'READY')",
        [sourceId, workspaceId],
      );
      const { SourceChunkRepository } = await import("@/server/modules/source/source-chunk.repository");
      await SourceChunkRepository.replace(sourceId, [
        { index: 0, content: "Estuary specimen FX-120", metadata: { page: 3 } },
        { index: 1, content: "Snow measurements" },
      ]);
      const hits = await SourceChunkRepository.keywords(workspaceId, "estuary", [sourceId]);
      expect(hits).toHaveLength(1);
      expect(hits[0]).toMatchObject({ sourceId, page: 3 });
      expect(await SourceChunkRepository.keywords(otherWorkspaceId, "estuary")).toHaveLength(0);
      expect(await SourceChunkRepository.keywords(workspaceId, "estuary", [])).toHaveLength(0);

      const { ConversationService } =
        await import("@/server/modules/conversation/conversation.service");
      const signal = new AbortController().signal;
      const payload = {
        messages: [
          {
            role: "user" as const,
            parts: [{ type: "text", text: "What did the report measure?" }],
          },
        ],
      };
      const first = await ConversationService.streamWorkspaceChat(
        workspaceId,
        userId,
        { ...payload, sourceIds: [sourceId] },
        signal,
        true,
      );
      const conversationId = first.headers.get("X-Conversation-Id")!;
      const turnId = first.headers.get("X-Research-Run-Id")!;
      expect(turnId.startsWith("focus-")).toBe(true);
      const retry = { ...payload, conversationId, resumeRunId: turnId, sourceIds: ["different"] };

      expect(await first.text()).toContain("The reply could not finish");
      const checkpointCount = async (id: string) =>
        Number(
          (
            await pool.query(
              "SELECT count(*) FROM flux_research.checkpoints WHERE thread_id = $1",
              [id],
            )
          ).rows[0].count,
        );
      expect(await checkpointCount(turnId)).toBeGreaterThan(0);
      await expect(
        ConversationService.streamWorkspaceChat(
          otherWorkspaceId,
          userId,
          retry,
          signal,
          true,
        ),
      ).rejects.toThrow("Conversation not found");
      await expect(
        ConversationService.streamWorkspaceChat(
          workspaceId,
          otherUserId,
          retry,
          signal,
          true,
        ),
      ).rejects.toThrow("Workspace not found");

      fail = false;
      pause = true;
      const resumed = await ConversationService.streamWorkspaceChat(
        workspaceId,
        userId,
        retry,
        signal,
        true,
      );
      await resumeStarted.promise;
      const duplicate = await ConversationService.streamWorkspaceChat(
        workspaceId,
        userId,
        retry,
        signal,
        true,
      );
      expect(await duplicate.text()).toContain(
        "This reply is already generating",
      );
      resumeGate.resolve();
      expect(await resumed.text()).toContain(
        "The report measured 20 tonnes [1].",
      );
      expect(planCalls).toBe(1);
      expect(retrievalCalls).toBe(1);

      const replay = await ConversationService.streamWorkspaceChat(
        workspaceId,
        userId,
        retry,
        signal,
        false,
      );
      expect(await replay.text()).toBe("The report measured 20 tonnes [1].");
      const messages = await ConversationService.getConversationMessages(
        conversationId,
        userId,
      );
      expect(messages).toHaveLength(2);
      expect(messages[1].citations?.[0]).toMatchObject({
        label: "1",
        page: 3,
        sourceId,
      });
      expect(await checkpointCount(turnId)).toBe(0);

      pause = false;
      stopAfterDelta = true;
      const stop = new AbortController();
      const partial = await ConversationService.streamWorkspaceChat(
        workspaceId,
        userId,
        { ...payload, conversationId },
        stop.signal,
        true,
      );
      const reader = partial.body!.getReader();
      const decoder = new TextDecoder();
      for (;;) {
        const part = await reader.read();
        if (part.done)
          throw new Error("Stream ended before Stop could be exercised");
        if (decoder.decode(part.value).includes('"type":"text"')) break;
      }
      stop.abort();
      while (!(await reader.read()).done) {
        /* Wait for the partial message commit. */
      }
      reader.releaseLock();
      const partialMessages = await ConversationService.getConversationMessages(
        conversationId,
        userId,
      );
      expect(partialMessages.at(-1)?.content).toBe(
        "The report measured 20 tonnes [1].",
      );
      expect(partialMessages.at(-1)?.citations?.[0]?.sourceId).toBe(sourceId);
      expect(
        await checkpointCount(partial.headers.get("X-Research-Run-Id")!),
      ).toBe(0);

      const { getWorkspaceSnapshot } = await import(
        "@/server/modules/workspace/workspace.service"
      );
      expect(await getWorkspaceSnapshot(workspaceId, otherUserId)).toBeUndefined();
      const snapshot = await getWorkspaceSnapshot(workspaceId, userId);
      expect(snapshot?.sources[0]?.id).toBe(sourceId);
      expect(Object.hasOwn(snapshot?.sources[0] ?? {}, "content")).toBe(false);
      expect(snapshot?.conversations[0]?.messages[0]?.id).toBe(partialMessages.at(-1)?.id);

      stopAfterDelta = false;
      fail = true;
      const interrupted = await ConversationService.streamWorkspaceChat(
        workspaceId,
        userId,
        { ...payload, conversationId },
        signal,
        true,
      );
      const interruptedId = interrupted.headers.get("X-Research-Run-Id")!;
      expect(await interrupted.text()).toContain("The reply could not finish");
      expect(await checkpointCount(interruptedId)).toBeGreaterThan(0);
      await ConversationService.deleteConversation(conversationId, userId);
      for (const table of [
        "checkpoints",
        "checkpoint_blobs",
        "checkpoint_writes",
      ]) {
        const rows = await pool.query(
          `SELECT count(*) FROM flux_research.${table} WHERE thread_id = $1`,
          [interruptedId],
        );
        expect(Number(rows.rows[0].count)).toBe(0);
      }
    } finally {
      resumeGate.resolve();
      try {
        await pool.query('DELETE FROM "user" WHERE id IN ($1, $2)', [
          userId,
          otherUserId,
        ]);
      } finally {
        await pool.end();
      }
    }
  });
}
