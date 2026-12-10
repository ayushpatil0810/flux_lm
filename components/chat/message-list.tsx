"use client";
import { HugeiconsIcon } from "@hugeicons/react";
import { File01Icon, BookOpen01Icon } from "@hugeicons/core-free-icons";

import * as React from "react";

import type { CitationMetadata, Message } from "@/lib/api";
import { CHAT_PROGRESS, type ChatProgress } from "@/lib/api/chat-events";
import { AiStatus } from "@/components/ui/ai-status";
import { Button } from "@/components/ui/button";
import { MarkdownContent } from "@/components/ui/markdown-content";
import { StreamingResponse } from "@/components/ui/streaming-response";

export interface StreamState {
  userText: string;
  assistantText: string;
  stage?: ChatProgress;
  isStreaming?: boolean;
}

export interface StreamError {
  userText: string;
  message: string;
  resume?: { conversationId: string; runId: string };
}

interface MessageListProps {
  messages: Message[];
  stream: StreamState | null;
  streamError: StreamError | null;
  onRetry: () => void;
  onContinue?: () => void;
  onOpenSource?: (sourceId: string) => void;
}

/**
 * Conversation transcript: user messages as blue bubbles on the right,
 * assistant replies as plain full-width markdown on the left — no role
 * labels, no cards, nothing between the user and the answer.
 */
export function MessageList({
  messages,
  stream,
  streamError,
  onRetry,
  onContinue,
  onOpenSource,
}: MessageListProps) {
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const transcriptRef = React.useRef<HTMLDivElement>(null);
  const pinnedToBottom = React.useRef(true);

  React.useEffect(() => {
    const el = scrollRef.current;
    const transcript = transcriptRef.current;
    if (!el || !transcript) return;

    const observer = new ResizeObserver(() => {
      if (pinnedToBottom.current) el.scrollTop = el.scrollHeight;
    });
    observer.observe(transcript);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  function handleScroll() {
    const el = scrollRef.current;
    if (!el) return;
    pinnedToBottom.current =
      el.scrollHeight - el.scrollTop - el.clientHeight < 80;
  }

  const lastMessage =
    messages.length > 0 ? messages[messages.length - 1] : null;
  const secondLastMessage =
    messages.length > 1 ? messages[messages.length - 2] : null;

  // Prevent rendering stream duplicate if messages already contains the assistant message
  const isAssistantAlreadyInMessages =
    lastMessage?.role === "ASSISTANT" &&
    stream?.assistantText !== undefined &&
    lastMessage.content === stream.assistantText;

  // Prevent rendering duplicate user bubble if messages already has the user message
  const isUserAlreadyInMessages = Boolean(
    stream?.userText &&
      ((lastMessage?.role === "USER" &&
        lastMessage.content === stream.userText) ||
        (secondLastMessage?.role === "USER" &&
          secondLastMessage.content === stream.userText)),
  );

  return (
    <div
      ref={scrollRef}
      onScroll={handleScroll}
      className="min-h-0 flex-1 overflow-y-auto"
    >
      <div
        ref={transcriptRef}
        className="mx-auto flex w-full max-w-3xl flex-col gap-4 sm:gap-5 px-3 sm:px-6 md:px-8 pt-2 sm:pt-3 pb-2"
      >
        {messages.map((message) => (
          <TranscriptMessage
            key={message.id}
            role={message.role}
            content={message.content}
            citations={message.citations}
            onOpenSource={onOpenSource}
          />
        ))}
        {stream && !isAssistantAlreadyInMessages ? (
          <>
            {!isUserAlreadyInMessages && (
              <TranscriptMessage role="USER" content={stream.userText} />
            )}
            <TranscriptMessage
              role="ASSISTANT"
              content={stream.assistantText}
              streaming={stream.isStreaming ?? true}
              stage={stream.stage}
            />
          </>
        ) : null}
        {streamError ? (
          <>
            {(!streamError.resume || streamError.resume.runId !== lastMessage?.id) && (
              <TranscriptMessage role="USER" content={streamError.userText} />
            )}
            <div
              role="alert"
              className="border-destructive/40 rounded-lg border px-4 py-3"
            >
              <p className="text-sm font-medium">The reply failed</p>
              <p className="text-muted-foreground mt-1 text-xs">
                {streamError.message}
              </p>
              <Button
                variant="outline"
                size="sm"
                className="mt-3"
                onClick={onRetry}
              >
                Try again
              </Button>
            </div>
          </>
        ) : null}
        {onContinue ? (
          <Button variant="outline" size="sm" className="self-start" onClick={onContinue}>
            Continue reply
          </Button>
        ) : null}
      </div>
    </div>
  );
}

interface TranscriptMessageProps {
  role: "USER" | "ASSISTANT";
  content: string;
  citations?: CitationMetadata[] | null;
  streaming?: boolean;
  stage?: ChatProgress;
  onOpenSource?: (sourceId: string) => void;
}

function TranscriptMessage({
  role,
  content,
  citations,
  streaming,
  stage,
  onOpenSource,
}: TranscriptMessageProps) {
  const isUser = role === "USER";

  if (isUser) {
    return (
      <article className="animate-in fade-in flex w-full justify-end duration-200">
        <div className="bg-primary text-primary-foreground max-w-[88%] sm:max-w-[80%] rounded-2xl px-3.5 py-2.5 sm:px-4 text-sm leading-relaxed">
          <p className="break-words whitespace-pre-wrap">{content}</p>
        </div>
      </article>
    );
  }

  return (
    <article className="animate-in fade-in w-full duration-200">
      {streaming && (
        <AiStatus state={content || stage === "writing" ? "writing" : "thinking"} label={stage ? CHAT_PROGRESS[stage] : undefined} />
      )}
      {streaming !== undefined ? (
        <StreamingResponse text={content} streaming={streaming} />
      ) : content ? (
        <MarkdownContent content={content} />
      ) : null}

      {citations && citations.length > 0 ? (
        <CitationList citations={citations} onOpenSource={onOpenSource} />
      ) : null}
    </article>
  );
}

function CitationList({
  citations,
  onOpenSource,
}: {
  citations: CitationMetadata[];
  onOpenSource?: (sourceId: string) => void;
}) {
  const unique = React.useMemo(() => {
    const seen = new Set<string>();
    return citations.filter((citation) => {
      const key =
        citation.label ?? `${citation.sourceId}:${citation.page ?? ""}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }, [citations]);

  return (
    <div className="mt-3 flex flex-wrap gap-1.5">
      {unique.map((citation, i) => {
        const url =
          citation.url && /^https?:\/\//i.test(citation.url)
            ? citation.url
            : undefined;
        const className =
          "border-border/70 bg-card hover:border-border hover:bg-muted/40 text-muted-foreground hover:text-foreground flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs transition-all duration-150 cursor-pointer text-left shadow-2xs focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:outline-none";
        const label = (
          <>
            <HugeiconsIcon
              icon={BookOpen01Icon}
              strokeWidth={1.5}
              className="text-muted-foreground group-hover:text-foreground size-3 transition-colors"
              aria-hidden
            />
            <span className="text-primary font-mono font-semibold">
              {citation.label ?? i + 1}
            </span>
            <span className="max-w-[160px] truncate">
              {citation.sourceTitle}
            </span>
          </>
        );
        return (
          <div key={citation.chunkId} className="group relative">
            {url ? (
              <a
                href={url}
                target="_blank"
                rel="noreferrer"
                className={className}
                title="Open web source"
              >
                {label}
              </a>
            ) : (
              <button
                type="button"
                onClick={() => onOpenSource?.(citation.sourceId)}
                className={className}
                title="Preview workspace source"
              >
                {label}
              </button>
            )}

            <div className="border-border bg-popover text-popover-foreground animate-in fade-in slide-in-from-bottom-1 pointer-events-none absolute bottom-full left-0 z-50 mb-2 hidden w-72 max-w-[calc(100vw-2rem)] rounded-xl border p-3 shadow-lg md:group-hover:block">
              <div className="border-border/60 flex items-center gap-2 border-b pb-2">
                <HugeiconsIcon
                  icon={File01Icon}
                  strokeWidth={1.5}
                  className="text-muted-foreground size-3.5"
                  aria-hidden
                />
                <p className="truncate text-xs font-medium">
                  {citation.sourceTitle}
                </p>
                {citation.page ? (
                  <span className="bg-muted text-muted-foreground ml-auto rounded px-1.5 py-0.5 font-mono text-[10px]">
                    pg {citation.page}
                  </span>
                ) : null}
              </div>
              {citation.excerpt && (
                <p className="text-muted-foreground font-inter mt-2 text-xs leading-relaxed font-normal">
                  &ldquo;{citation.excerpt}&rdquo;
                </p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
