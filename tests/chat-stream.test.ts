import { expect, test } from "bun:test";
import { streamWorkspaceChat } from "@/lib/api/chat";
import { CHAT_STREAM_TYPE } from "@/lib/api/chat-events";
import { createChatResponse } from "@/server/modules/chat/chat-stream";

const body = {
  messages: [
    { role: "user" as const, parts: [{ type: "text", text: "Hello" }] },
  ],
};

test("reads progress and UTF-8 deltas across arbitrary framed-stream boundaries", async () => {
  const bytes = new TextEncoder().encode(
    '{"type":"progress","stage":"workspace"}\n{"type":"text","text":"Résumé"}\n{"type":"done"}\n',
  );
  const fetchOriginal = globalThis.fetch;
  try {
    globalThis.fetch = Object.assign(
      async () =>
        new Response(
          new ReadableStream({
            start(controller) {
              for (const byte of bytes) controller.enqueue(Uint8Array.of(byte));
              controller.close();
            },
          }),
          {
            headers: {
              "Content-Type": CHAT_STREAM_TYPE,
              "X-Conversation-Id": "chat-1",
              "X-Research-Run-Id": "turn-1",
            },
          },
        ),
      fetchOriginal,
    );
    const text: string[] = [];
    const progress: string[] = [];
    const result = await streamWorkspaceChat("test", body, {
      onChunk: (chunk) => text.push(chunk),
      onProgress: (stage) => progress.push(stage),
    });
    expect(text.join("")).toBe("Résumé");
    expect(progress).toEqual(["workspace"]);
    expect(result).toEqual({ conversationId: "chat-1", runId: "turn-1" });
  } finally {
    globalThis.fetch = fetchOriginal;
  }
});

test("treats an unclean EOF as retryable and keeps the conversation and turn IDs", async () => {
  const fetchOriginal = globalThis.fetch;
  try {
    globalThis.fetch = Object.assign(
      async () =>
        new Response('{"type":"text","text":"partial"}\n', {
          headers: {
            "Content-Type": CHAT_STREAM_TYPE,
            "X-Conversation-Id": "chat-1",
            "X-Research-Run-Id": "turn-1",
          },
        }),
      fetchOriginal,
    );
    try {
      await streamWorkspaceChat("test", body, { onChunk: () => {} });
      throw new Error("Expected an interrupted response");
    } catch (error) {
      expect(error).toMatchObject({
        conversationId: "chat-1",
        runId: "turn-1",
      });
    }
  } finally {
    globalThis.fetch = fetchOriginal;
  }
});

test("keeps legacy plain-text clients compatible and redacts mid-stream errors", async () => {
  const common = {
    conversationId: "test",
    runId: "turn",
    signal: new AbortController().signal,
    messageForError: () => "Please retry.",
  };
  const plain = createChatResponse({
    ...common,
    events: false,
    async run(_signal, send) {
      send({ type: "progress", stage: "writing" });
      send({ type: "text", text: "Hello!" });
    },
  });
  expect(plain.headers.get("content-type")).toBe("text/plain; charset=utf-8");
  expect(await plain.text()).toBe("Hello!");

  const framed = createChatResponse({
    ...common,
    events: true,
    async run() {
      throw new Error("private provider details");
    },
  });
  expect(await framed.text()).toBe(
    '{"type":"error","message":"Please retry."}\n',
  );
});

test("cancelling the response body signals active graph work", async () => {
  const stopped = Promise.withResolvers<void>();
  const response = createChatResponse({
    conversationId: "test",
    runId: "turn",
    signal: new AbortController().signal,
    events: true,
    messageForError: () => "Please retry.",
    async run(signal) {
      await new Promise<void>((resolve) =>
        signal.addEventListener("abort", () => resolve(), { once: true }),
      );
      stopped.resolve();
    },
  });
  await response.body?.cancel();
  await stopped.promise;
});

test("delivers progress while research is still in flight", async () => {
  const workspaceSearch = Promise.withResolvers<void>();
  const response = createChatResponse({
    conversationId: "test",
    runId: "turn",
    signal: new AbortController().signal,
    events: true,
    messageForError: () => "Please retry.",
    async run(_signal, send) {
      send({ type: "progress", stage: "workspace" });
      await workspaceSearch.promise;
      send({ type: "text", text: "Finished searching." });
    },
  });

  const reader = response.body!.getReader();
  try {
    const first = await reader.read();
    expect(new TextDecoder().decode(first.value)).toContain(
      '"stage":"workspace"',
    );
    workspaceSearch.resolve();
    const second = await reader.read();
    expect(new TextDecoder().decode(second.value)).toContain(
      "Finished searching.",
    );
  } finally {
    workspaceSearch.resolve();
    reader.releaseLock();
  }
});
