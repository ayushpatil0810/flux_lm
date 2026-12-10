import { CHAT_STREAM_TYPE, type ChatEvent } from "@/lib/api/chat-events";

export function createChatResponse(input: {
  conversationId: string;
  runId: string;
  signal: AbortSignal;
  events: boolean;
  run(signal: AbortSignal, send: (event: ChatEvent) => void): Promise<void>;
  messageForError(error: unknown): string;
}) {
  const cancelled = new AbortController();
  const signal = AbortSignal.any([input.signal, cancelled.signal]);
  const encoder = new TextEncoder();
  const body = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (event: ChatEvent) => {
        if (signal.aborted) return;
        if (input.events) {
          controller.enqueue(encoder.encode(JSON.stringify(event) + "\n"));
        } else if (event.type === "text") {
          controller.enqueue(encoder.encode(event.text));
        }
      };
      try {
        await input.run(signal, send);
        send({ type: "done" });
      } catch (error) {
        if (!signal.aborted) {
          const message = input.messageForError(error);
          if (!input.events) {
            controller.error(new Error(message));
            return;
          }
          send({ type: "error", message });
        }
      }
      if (!cancelled.signal.aborted) controller.close();
    },
    cancel(reason) {
      cancelled.abort(reason);
    },
  });

  return new Response(body, {
    headers: {
      "Content-Type": `${input.events ? CHAT_STREAM_TYPE : "text/plain"}; charset=utf-8`,
      "Cache-Control": "no-store, no-transform",
      "X-Conversation-Id": input.conversationId,
      "X-Research-Run-Id": input.runId,
    },
  });
}
