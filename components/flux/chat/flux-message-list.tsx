"use client";

import * as React from "react";
import {
  RiBookOpenLine,
  RiCheckLine,
  RiErrorWarningLine,
  RiExternalLinkLine,
  RiFileCopyLine,
  RiFileTextLine,
  RiRefreshLine,
  RiVolumeMuteLine,
  RiVolumeUpLine,
} from "@remixicon/react";
import { motion, useReducedMotion } from "motion/react";

import type { CitationMetadata, Message } from "@/lib/api";
import { CHAT_PROGRESS, type ChatProgress } from "@/lib/api/chat-events";
import { Button } from "@/components/base/buttons/button";
import {
  Popover,
  PopoverTrigger,
} from "@/components/base/popover/popover";
import { AgentThinking } from "@/components/application/agent-thinking/agent-thinking";
import { FluxMarkdown } from "@/components/flux/shared/flux-markdown";
import { cx } from "@/utils/cx";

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

export interface FluxMessageListProps {
  messages: Message[];
  stream: StreamState | null;
  streamError: StreamError | null;
  onRetry: () => void;
  onContinue?: () => void;
  onOpenSource?: (sourceId: string) => void;
  onScrolledUnderChange?: (scrolledUnder: boolean) => void;
}

export function FluxMessageList({
  messages,
  stream,
  streamError,
  onRetry,
  onContinue,
  onOpenSource,
  onScrolledUnderChange,
}: FluxMessageListProps) {
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const transcriptRef = React.useRef<HTMLDivElement>(null);
  const pinnedToBottom = React.useRef(true);

  React.useEffect(() => {
    const el = scrollRef.current;
    const transcript = transcriptRef.current;
    if (!el || !transcript) return;

    const observer = new ResizeObserver(() => {
      if (pinnedToBottom.current) {
        el.scrollTop = el.scrollHeight;
      }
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
    onScrolledUnderChange?.(el.scrollTop > 4);
  }

  const lastMessage =
    messages.length > 0 ? messages[messages.length - 1] : null;
  const secondLastMessage =
    messages.length > 1 ? messages[messages.length - 2] : null;

  const isAssistantAlreadyInMessages =
    lastMessage?.role === "ASSISTANT" &&
    stream?.assistantText !== undefined &&
    lastMessage.content === stream.assistantText;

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
        className="mx-auto flex w-full max-w-3xl flex-col gap-5 px-4 pt-[68px] pb-6 sm:px-6"
      >
        {messages.map((message) => (
          <TranscriptMessage
            key={message.id}
            role={message.role}
            content={message.content}
            citations={message.citations}
            createdAt={message.createdAt}
            onOpenSource={onOpenSource}
          />
        ))}

        {stream && !isAssistantAlreadyInMessages ? (
          <>
            {!isUserAlreadyInMessages ? (
              <TranscriptMessage role="USER" content={stream.userText} />
            ) : null}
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
            {!streamError.resume ||
            streamError.resume.runId !== lastMessage?.id ? (
              <TranscriptMessage role="USER" content={streamError.userText} />
            ) : null}
            <div
              role="alert"
              className="rounded-2xl border border-border-error-default bg-background-primary-default p-4 shadow-xs"
            >
              <div className="flex items-start gap-2.5">
                <RiErrorWarningLine
                  className="mt-0.5 size-4 shrink-0 text-text-error-primary"
                  aria-hidden
                />
                <div className="min-w-0 flex-1">
                  <p className="text-body-medium text-text-primary">
                    The reply failed
                  </p>
                  <p className="mt-1 text-body-2-regular text-text-secondary">
                    {streamError.message}
                  </p>
                  <Button
                    variant="secondary"
                    size="small"
                    leadingIcon={RiRefreshLine}
                    className="mt-3"
                    onClick={onRetry}
                  >
                    Try again
                  </Button>
                </div>
              </div>
            </div>
          </>
        ) : null}

        {onContinue ? (
          <div className="flex justify-start">
            <Button
              variant="secondary"
              size="small"
              leadingIcon={RiRefreshLine}
              onClick={onContinue}
            >
              Continue reply
            </Button>
          </div>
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
  createdAt?: string;
  onOpenSource?: (sourceId: string) => void;
}

function TranscriptMessage({
  role,
  content,
  citations,
  streaming = false,
  stage,
  createdAt,
  onOpenSource,
}: TranscriptMessageProps) {
  const reduceMotion = useReducedMotion();

  if (role === "USER") {
    return (
      <motion.article
        initial={reduceMotion ? false : { opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduceMotion ? 0 : 0.18 }}
        className="flex w-full justify-end"
      >
        <p className="ms-auto flex w-fit max-w-[82%] flex-col rounded-2xl bg-background-primary-default px-3.5 py-2.5 text-start text-body-regular break-words whitespace-pre-wrap text-text-primary shadow-card sm:max-w-[75%]">
          {content}
        </p>
      </motion.article>
    );
  }

  return (
    <article className="group/message flex w-full flex-col gap-2 px-1">
      {streaming ? (
        <AgentThinking
          variant="wave"
          label={stage ? CHAT_PROGRESS[stage] : "Thinking"}
          tone="default"
          className="py-0.5"
        />
      ) : null}

      {content ? (
        <FluxMarkdown content={content} streaming={streaming} />
      ) : null}

      {citations && citations.length > 0 ? (
        <CitationList citations={citations} onOpenSource={onOpenSource} />
      ) : null}

      {content ? (
        <MessageActions
          text={content}
          createdAt={createdAt}
          hidden={streaming}
        />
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
    <div className="flex flex-wrap gap-1.5 pt-1">
      {unique.map((citation, index) => (
        <CitationChip
          key={citation.chunkId}
          citation={citation}
          fallbackNumber={index + 1}
          onOpenSource={onOpenSource}
        />
      ))}
    </div>
  );
}

function CitationChip({
  citation,
  fallbackNumber,
  onOpenSource,
}: {
  citation: CitationMetadata;
  fallbackNumber: number;
  onOpenSource?: (sourceId: string) => void;
}) {
  const [open, setOpen] = React.useState(false);
  const url =
    citation.url && /^https?:\/\//i.test(citation.url)
      ? citation.url
      : undefined;

  return (
    <PopoverTrigger isOpen={open} onOpenChange={setOpen}>
      <Button
        variant="secondary"
        size="xs"
        onClick={() => setOpen(true)}
        className="h-7 rounded-full border-transparent bg-background-primary-default px-2.5 text-caption-1-medium text-text-secondary shadow-2xs hover:bg-background-primary-hover hover:text-text-primary"
      >
        <RiBookOpenLine
          className="size-3.5 shrink-0 text-foreground-icon-secondary"
          aria-hidden
        />
        <span className="font-mono text-caption-1-semibold text-accent-600">
          {citation.label ?? fallbackNumber}
        </span>
        <span className="max-w-[150px] truncate">{citation.sourceTitle}</span>
      </Button>

      <Popover placement="top start" className="w-72 max-w-[calc(100vw-2rem)] p-3">
        <div className="flex items-center gap-2 border-b border-separator-border pb-2">
          <RiFileTextLine
            className="size-4 shrink-0 text-foreground-icon-secondary"
            aria-hidden
          />
          <p className="min-w-0 flex-1 truncate text-caption-1-semibold text-text-primary">
            {citation.sourceTitle}
          </p>
          {citation.page ? (
            <span className="shrink-0 rounded-md bg-background-secondary-default px-1.5 py-0.5 font-mono text-caption-1-medium text-text-tertiary">
              pg {citation.page}
            </span>
          ) : null}
        </div>

        {citation.excerpt ? (
          <p className="mt-2 line-clamp-4 text-body-2-regular leading-relaxed text-text-secondary">
            &ldquo;{citation.excerpt}&rdquo;
          </p>
        ) : null}

        <div className="mt-2.5 flex justify-end">
          {url ? (
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setOpen(false)}
              className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-caption-1-semibold text-accent-600 transition-colors hover:bg-background-secondary-hover"
            >
              <span>Open link</span>
              <RiExternalLinkLine className="size-3.5" aria-hidden />
            </a>
          ) : onOpenSource ? (
            <Button
              variant="ghost"
              size="xs"
              onClick={() => {
                setOpen(false);
                onOpenSource(citation.sourceId);
              }}
            >
              Open source
            </Button>
          ) : null}
        </div>
      </Popover>
    </PopoverTrigger>
  );
}

function MessageActions({
  text,
  createdAt,
  hidden,
}: {
  text: string;
  createdAt?: string;
  hidden: boolean;
}) {
  const [copied, setCopied] = React.useState(false);
  const [speaking, setSpeaking] = React.useState(false);
  const canSpeak =
    typeof window !== "undefined" && "speechSynthesis" in window;

  React.useEffect(() => {
    return () => {
      if (speaking && typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [speaking]);

  function handleCopy() {
    navigator.clipboard?.writeText(text).catch(() => undefined);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  function toggleSpeak() {
    if (!canSpeak) return;
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  }

  const formattedTime = React.useMemo(() => {
    if (!createdAt) return null;
    const ms = Date.parse(createdAt);
    if (Number.isNaN(ms)) return null;
    return new Date(ms).toLocaleTimeString([], {
      hour: "numeric",
      minute: "2-digit",
    });
  }, [createdAt]);

  return (
    <div
      className={cx(
        "flex items-center gap-0.5 text-foreground-icon-secondary transition-opacity duration-150",
        hidden
          ? "pointer-events-none opacity-0"
          : "opacity-0 group-hover/message:opacity-100 group-focus-within/message:opacity-100",
        speaking && "opacity-100",
      )}
    >
      <Button
        variant="ghost"
        size="xs"
        iconOnly
        leadingIcon={copied ? RiCheckLine : RiFileCopyLine}
        aria-label={copied ? "Copied message" : "Copy message"}
        onClick={handleCopy}
        className="size-7 rounded-md"
      />
      {canSpeak ? (
        <Button
          variant="ghost"
          size="xs"
          iconOnly
          leadingIcon={speaking ? RiVolumeMuteLine : RiVolumeUpLine}
          aria-label={speaking ? "Stop reading aloud" : "Read aloud"}
          aria-pressed={speaking}
          onClick={toggleSpeak}
          className="size-7 rounded-md"
        />
      ) : null}
      {formattedTime ? (
        <span className="ps-1.5 text-caption-1-regular text-text-tertiary">
          {formattedTime}
        </span>
      ) : null}
    </div>
  );
}
