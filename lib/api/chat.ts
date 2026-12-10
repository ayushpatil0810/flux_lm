import { ApiClientError } from "./client";
import { endpoints } from "./endpoints";
import type { StreamChatRequest } from "./types";
import { CHAT_PROGRESS, CHAT_STREAM_TYPE, type ChatProgress } from "./chat-events";

interface StreamWorkspaceChatOptions {
  signal?: AbortSignal;
  onChunk: (text: string) => void;
  onProgress?: (stage: ChatProgress) => void;
}

interface StreamWorkspaceChatResult {
  /**
   * The conversation the exchange was persisted to. When the request
   * omitted conversationId, the server creates one and returns its id
   * in the X-Conversation-Id response header.
   */
  conversationId: string | null;
  runId: string | null;
}

/**
 * POSTs a chat exchange and reads typed events or a legacy plain-text stream.
 * Failures before streaming starts arrive as the standard JSON error
 * envelope and are thrown as ApiClientError like any other endpoint.
 */
export async function streamWorkspaceChat(
  workspaceId: string,
  payload: StreamChatRequest,
  { signal, onChunk, onProgress }: StreamWorkspaceChatOptions,
): Promise<StreamWorkspaceChatResult> {
  let response: Response;
  try {
    response = await fetch(endpoints.chat(workspaceId), {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: CHAT_STREAM_TYPE },
      body: JSON.stringify(payload),
      credentials: "same-origin",
      signal,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw error;
    }
    throw new ApiClientError(
      0,
      "Network request failed. Check your connection and try again.",
    );
  }

  if (!response.ok) {
    let message = `Request failed with status ${response.status}.`;
    let details: unknown;
    try {
      const envelope = (await response.json()) as {
        success: false;
        error?: string;
        details?: unknown;
      };
      if (typeof envelope.error === "string" && envelope.error) {
        message = envelope.error;
      }
      details = envelope.details;
    } catch {
      // Non-JSON error body; keep the generic message.
    }
    throw new ApiClientError(response.status, message, details);
  }

  if (!response.body) {
    throw new ApiClientError(
      response.status,
      "The server did not return a stream.",
    );
  }

  const conversationId = response.headers.get("X-Conversation-Id");
  const runId = response.headers.get("X-Research-Run-Id");
  const events = response.headers.get("content-type")?.startsWith(CHAT_STREAM_TYPE);
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let finished = false;

  function consume(text: string, flush = false) {
    if (!events) {
      if (text) onChunk(text);
      return;
    }
    buffer += text;
    const lines = buffer.split("\n");
    buffer = flush ? "" : lines.pop() ?? "";
    for (const line of lines) {
      if (!line.trim()) continue;
      const event = JSON.parse(line);
      if (event?.type === "text" && typeof event.text === "string") onChunk(event.text);
      if (event?.type === "progress" && Object.hasOwn(CHAT_PROGRESS, event.stage)) {
        onProgress?.(event.stage);
      }
      if (event?.type === "error") {
        throw new ApiClientError(500, typeof event.message === "string" ? event.message : "The reply failed.");
      }
      if (event?.type === "done") finished = true;
    }
  }

  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      consume(decoder.decode(value, { stream: true }));
    }
    consume(decoder.decode(), true);
    if (events && !finished) throw new ApiClientError(0, "The reply was interrupted. Try again to continue.");
  } catch (err) {
    if (err && typeof err === "object") {
      Object.assign(err, { conversationId, runId });
    }
    throw err;
  } finally {
    reader.releaseLock();
  }

  return { conversationId, runId };
}
