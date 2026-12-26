"use client";

import * as React from "react";
import {
  RiBookOpenLine,
  RiBookmarkLine,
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

import { useImportTextSource } from "@/hooks/use-sources";
import { useWorkspaceContext } from "@/components/flux/workspace/workspace-context";
import { toast } from "@/components/base/toast/toast";
import type { CitationMetadata, Message } from "@/lib/api";
import { CHAT_PROGRESS, type ChatProgress } from "@/lib/api/chat-events";
import { Button } from "@/components/base/buttons/button";
import { Popover, PopoverTrigger } from "@/components/base/popover/popover";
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
  onOpenSource?: (citation: CitationMetadata) => void;
  onScrolledUnderChange?: (scrolledUnder: boolean) => void;
}

const subscribe = () => () => {};
function useHydrated() {
  return React.useSyncExternalStore(subscribe, () => true, () => false);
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

  const hydrated = useHydrated();
  // Show the latest exchange before JS starts, then restore normal scrolling.
  React.useLayoutEffect(() => {
    const el = scrollRef.current;
    if (el && hydrated) el.scrollTop = el.scrollHeight;
  }, [hydrated]);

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
      role="region"
      aria-label="Chat history"
      tabIndex={0}
      className={cx(
        "hide-scrollbar min-h-0 flex-1 overflow-y-auto focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-foreground-icon-tertiary",
        !hydrated && "flex flex-col-reverse [clip-path:inset(3rem_0_0)]",
      )}
    >
      <div
        ref={transcriptRef}
        className="mx-auto mb-auto flex w-full max-w-3xl shrink-0 flex-col gap-5 px-4 pt-[68px] pb-6 sm:px-6"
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
              className="border-border-error-default bg-background-primary-default rounded-2xl border p-4 shadow-xs"
            >
              <div className="flex items-start gap-2.5">
                <RiErrorWarningLine
                  className="text-text-error-primary mt-0.5 size-4 shrink-0"
                  aria-hidden
                />
                <div className="min-w-0 flex-1">
                  <p className="text-body-medium text-text-primary">
                    The reply failed
                  </p>
                  <p className="text-body-2-regular text-text-secondary mt-1">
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
  onOpenSource?: (citation: CitationMetadata) => void;
}

const TranscriptMessage = React.memo(function TranscriptMessage({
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
        initial={createdAt || reduceMotion ? false : { opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduceMotion ? 0 : 0.18 }}
        className="flex w-full justify-end"
      >
        <p className="bg-background-primary-default text-body-regular text-text-primary shadow-card ms-auto flex w-fit max-w-[82%] flex-col rounded-2xl px-3.5 py-2.5 text-start break-words whitespace-pre-wrap sm:max-w-[75%]">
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
        <FluxMarkdown
          content={content}
          streaming={streaming}
          renderCitation={
            citations?.length
              ? (label) => {
                  const citation = citations.find(
                    (item) => item.label === label,
                  );
                  return (
                    citation && (
                      <CitationChip
                        citation={citation}
                        inline
                        onOpenSource={onOpenSource}
                      />
                    )
                  );
                }
              : undefined
          }
        />
      ) : null}

      {citations?.some((item) => !item.label) ? (
        <CitationList citations={citations} onOpenSource={onOpenSource} />
      ) : null}

      {content ? (
        <MessageActions
          text={content}
          citations={citations}
          createdAt={createdAt}
          hidden={streaming}
        />
      ) : null}
    </article>
  );
});

function CitationList({
  citations,
  onOpenSource,
}: {
  citations: CitationMetadata[];
  onOpenSource?: (citation: CitationMetadata) => void;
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
  inline,
  onOpenSource,
}: {
  citation: CitationMetadata;
  inline?: boolean;
  fallbackNumber?: number;
  onOpenSource?: (citation: CitationMetadata) => void;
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
        aria-label={
          "Source " +
          (citation.label ?? fallbackNumber) +
          ", " +
          citation.sourceTitle
        }
        className={
          inline
            ? "bg-background-tertiary-default text-caption-1-semibold text-text-primary hover:bg-background-tertiary-hover inline-flex h-5 min-w-5 rounded-md border-transparent px-1 align-baseline shadow-none"
            : "bg-background-primary-default text-caption-1-medium text-text-secondary hover:bg-background-primary-hover hover:text-text-primary h-7 rounded-lg px-2 shadow-none"
        }
      >
        {inline ? (
          citation.label
        ) : (
          <span className="flex items-center gap-1.5">
            <RiBookOpenLine
              className="text-foreground-icon-secondary size-3.5 shrink-0"
              aria-hidden
            />
            <span className="text-caption-1-semibold text-text-primary tabular-nums">
              {citation.label ?? fallbackNumber}
            </span>
            <span className="max-w-[150px] truncate">
              {citation.sourceTitle}
            </span>
          </span>
        )}
      </Button>

      <Popover
        aria-label="Source excerpt"
        placement="top start"
        className="w-72 max-w-[calc(100vw-2rem)] p-3"
      >
        <div className="border-separator-border flex items-center gap-2 border-b pb-2">
          <RiFileTextLine
            className="text-foreground-icon-secondary size-4 shrink-0"
            aria-hidden
          />
          <p className="text-caption-1-semibold text-text-primary min-w-0 flex-1 truncate">
            {citation.sourceTitle}
          </p>
          {citation.page ? (
            <span className="bg-background-secondary-default text-caption-1-medium text-text-tertiary shrink-0 rounded-md px-1.5 py-0.5 font-mono">
              pg {citation.page}
            </span>
          ) : null}
        </div>

        {citation.excerpt ? (
          <p className="text-body-2-regular text-text-secondary mt-2 line-clamp-4 leading-relaxed">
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
              className="text-caption-1-semibold text-accent-600 hover:bg-background-secondary-hover inline-flex items-center gap-1 rounded-lg px-2 py-1 transition-colors"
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
                onOpenSource(citation);
              }}
            >
              {citation.page
                ? "Open page " + citation.page
                : citation.timestamp
                  ? "Go to " + citation.timestamp
                  : "Open source"}
            </Button>
          ) : null}
        </div>
      </Popover>
    </PopoverTrigger>
  );
}

function MessageActions({
  text,
  citations,
  createdAt,
  hidden,
}: {
  text: string;
  citations?: CitationMetadata[] | null;
  createdAt?: string;
  hidden: boolean;
}) {
  const { data: workspace } = useWorkspaceContext();
  const note = useImportTextSource(workspace?.id ?? "");
  const [copied, setCopied] = React.useState(false);
  const [speaking, setSpeaking] = React.useState(false);
  const hydrated = useHydrated();
  const canSpeak = hydrated && "speechSynthesis" in window;

  React.useEffect(() => {
    return () => {
      if (
        speaking &&
        typeof window !== "undefined" &&
        "speechSynthesis" in window
      ) {
        window.speechSynthesis.cancel();
      }
    };
  }, [speaking]);

  function handleCopy() {
    navigator.clipboard?.writeText(text).catch(() => undefined);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  function saveAnswer() {
    const references = citations?.map(
      (item, i) =>
        "[" +
        (item.label ?? i + 1) +
        "] " +
        item.sourceTitle +
        (item.page ? ", p. " + item.page : "") +
        (item.url ? " " + item.url : ""),
    );
    note.mutate(
      {
        type: "MARKDOWN",
        title:
          "Flux note · " +
          text.replace(/[#*_]/g, "").trim().split("\n")[0].slice(0, 70),
        content: [text, references?.join("\n\n")]
          .filter(Boolean)
          .join("\n\n---\n\n"),
      },
      {
        onSuccess: () => toast.success("Answer added to sources"),
        onError: () => toast.error("Could not save this answer"),
      },
    );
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
    if (!hydrated || !createdAt) return null;
    const ms = Date.parse(createdAt);
    if (Number.isNaN(ms)) return null;
    return new Date(ms).toLocaleTimeString([], {
      hour: "numeric",
      minute: "2-digit",
    });
  }, [createdAt, hydrated]);

  return (
    <div
      className={cx(
        "text-foreground-icon-secondary flex items-center gap-0.5 transition-opacity duration-150",
        hidden
          ? "pointer-events-none opacity-0"
          : "group-focus-within/message:opacity-100 group-hover/message:opacity-100 sm:pointer-fine:opacity-0",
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
      {!hidden && workspace && (
        <Button
          variant="ghost"
          size="xs"
          iconOnly
          leadingIcon={note.isSuccess ? RiCheckLine : RiBookmarkLine}
          aria-label="Save answer as source"
          title="Save answer as source"
          disabled={note.isPending || note.isSuccess}
          onClick={saveAnswer}
          className="size-7 rounded-md"
        />
      )}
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
        <span className="text-caption-1-regular text-text-tertiary ps-1.5">
          {formattedTime}
        </span>
      ) : null}
    </div>
  );
}
