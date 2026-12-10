"use client";

import * as React from "react";
import { useQueryClient } from "@tanstack/react-query";
import { RiArrowRightLine, RiFileUploadLine } from "@remixicon/react";

import {
  ApiClientError,
  apiFetch,
  endpoints,
  getErrorMessage,
  queryKeys,
  streamWorkspaceChat,
  type ChatModel,
  type Message,
} from "@/lib/api";
import { CHAT_MODEL, CHAT_MODELS } from "@/lib/constants";
import { useConversations, useMessages } from "@/hooks/use-conversations";
import { useSources } from "@/hooks/use-sources";
import { Skeleton, SkeletonText } from "@/components/base/skeleton/skeleton";
import { toast } from "@/components/base/toast/toast";
import { ErrorState, LoadingState } from "@/components/flux/shared/state-cards";
import { WorkspaceCenterHeader } from "@/components/flux/workspace/workspace-center-header";
import { useWorkspaceContext } from "@/components/flux/workspace/workspace-context";
import {
  useWorkspacePanel,
  useWorkspacePreview,
} from "@/components/flux/workspace/workspace-panel-context";
import { FluxComposer } from "@/components/flux/chat/flux-composer";
import {
  FluxMessageList,
  type StreamError,
  type StreamState,
} from "@/components/flux/chat/flux-message-list";

const SUGGESTED_PROMPTS = [
  {
    label: "Summarize key takeaways",
    prompt: "Summarize the key takeaways from the connected sources.",
  },
  {
    label: "Extract main insights",
    prompt: "What are the main insights across all documents?",
  },
  {
    label: "Find user feedback",
    prompt: "Find mentions of user feedback and requests.",
  },
  {
    label: "List action items",
    prompt: "Extract key action items and next steps.",
  },
] as const;

export interface FluxChatViewProps {
  workspaceId: string;
  onOpenSettings: () => void;
  onOpenMemories: () => void;
  sourcesCount?: number;
  artifactsCount?: number;
}

export function FluxChatView({
  workspaceId,
  onOpenSettings,
  onOpenMemories,
  sourcesCount = 0,
  artifactsCount = 0,
}: FluxChatViewProps) {
  const queryClient = useQueryClient();
  const { setLeftOpen, setImportDialogOpen } = useWorkspacePanel();
  const { setPreviewSource } = useWorkspacePreview();

  const { data: workspace } = useWorkspaceContext();
  const { data: conversations, isPending: isConversationsPending } =
    useConversations(workspaceId);
  const { data: sources } = useSources(workspaceId);

  const noSources = sources !== undefined && sources.length === 0;

  const [selectedConversationId, setSelectedConversationId] = React.useState<
    string | undefined
  >(undefined);
  const [scrolledUnder, setScrolledUnder] = React.useState(false);

  const activeConversationId =
    selectedConversationId ??
    (conversations && conversations.length > 0 ? conversations[0].id : undefined);

  const messagesQuery = useMessages(activeConversationId);

  const [model, setModel] = React.useState<ChatModel | null>(null);
  const [webSearch, setWebSearch] = React.useState(false);
  const [stream, setStream] = React.useState<StreamState | null>(null);
  const [streamError, setStreamError] = React.useState<StreamError | null>(
    null,
  );
  const abortRef = React.useRef<AbortController | null>(null);
  const [openedAt] = React.useState(Date.now);

  const hasEverStreamedRef = React.useRef(false);
  const lastStreamRef = React.useRef<StreamState | null>(null);

  const effectiveModel: ChatModel =
    model ?? (CHAT_MODELS.find((m) => m === workspace?.defaultModel) ?? CHAT_MODEL);

  React.useEffect(() => {
    setSelectedConversationId(undefined);
    setStream(null);
    setStreamError(null);
    setScrolledUnder(false);
    lastStreamRef.current = null;
    hasEverStreamedRef.current = false;
  }, [workspaceId]);

  React.useEffect(() => {
    return () => {
      abortRef.current?.abort();
      abortRef.current = null;
    };
  }, [workspaceId]);

  async function send(
    text: string,
    resume?: { conversationId: string; runId: string },
  ) {
    const content = text.trim();
    if (!content || stream || abortRef.current) return;

    hasEverStreamedRef.current = true;
    setStreamError(null);
    const newStream: StreamState = {
      userText: content,
      assistantText: "",
      isStreaming: true,
    };
    setStream(newStream);
    lastStreamRef.current = newStream;

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const { conversationId: returnedId, runId: returnedRunId } =
        await streamWorkspaceChat(
          workspaceId,
          {
            conversationId: resume?.conversationId ?? activeConversationId,
            resumeRunId: resume?.runId,
            messages: [{ role: "user", parts: [{ type: "text", text: content }] }],
            model: effectiveModel,
            webSearch,
          },
          {
            signal: controller.signal,
            onProgress(stage) {
              const current = lastStreamRef.current;
              if (!current || abortRef.current !== controller) return;
              const updated = { ...current, stage };
              lastStreamRef.current = updated;
              setStream(updated);
            },
            onChunk(chunk) {
              const current = lastStreamRef.current;
              if (!current || abortRef.current !== controller) return;
              const updated = {
                ...current,
                assistantText: current.assistantText + chunk,
              };
              lastStreamRef.current = updated;
              setStream(updated);
            },
          },
        );

      if (abortRef.current !== controller) return;
      const targetId =
        returnedId ?? resume?.conversationId ?? activeConversationId;
      const assistantText = lastStreamRef.current?.assistantText ?? "";
      if (targetId) {
        setSelectedConversationId(targetId);
      }

      setStream((current) =>
        current ? { ...current, isStreaming: false } : null,
      );

      if (targetId) {
        try {
          const persistedMessages = await apiFetch<Message[]>(
            endpoints.conversations.messages(targetId),
          );
          queryClient.setQueryData(
            queryKeys.conversations.messages(targetId),
            persistedMessages,
          );
        } catch {
          const fallbackMessages = [...(messagesQuery.data ?? [])];
          const fallbackId = `opt-${targetId}-${fallbackMessages.length}`;
          if (!fallbackMessages.some((message) => message.id === returnedRunId)) {
            fallbackMessages.push({
              id: returnedRunId ?? `${fallbackId}-user`,
              conversationId: targetId,
              role: "USER",
              content,
              citations: null,
              createdAt: new Date().toISOString(),
            });
          }
          const replyId = returnedRunId
            ? `reply-${returnedRunId}`
            : `${fallbackId}-assistant`;
          if (!fallbackMessages.some((message) => message.id === replyId)) {
            fallbackMessages.push({
              id: replyId,
              conversationId: targetId,
              role: "ASSISTANT",
              content: assistantText,
              citations: null,
              createdAt: new Date().toISOString(),
            });
          }
          queryClient.setQueryData(
            queryKeys.conversations.messages(targetId),
            fallbackMessages,
          );
        }
      }

      void queryClient.invalidateQueries({
        queryKey: queryKeys.conversations.all(workspaceId),
      });

      if (abortRef.current === controller) {
        setStream(null);
        lastStreamRef.current = null;
      }
    } catch (error) {
      if (abortRef.current !== controller) return;
      const streamIds = error as {
        conversationId?: string | null;
        runId?: string | null;
      };
      const returnedId =
        streamIds?.conversationId ??
        resume?.conversationId ??
        activeConversationId;
      const runId = streamIds?.runId ?? resume?.runId;
      if (returnedId) {
        setSelectedConversationId(returnedId);
      }

      if (controller.signal.aborted) {
        void queryClient.invalidateQueries({
          queryKey: queryKeys.conversations.all(workspaceId),
        });
        if (returnedId) {
          void queryClient.invalidateQueries({
            queryKey: queryKeys.conversations.messages(returnedId),
          });
        }
        lastStreamRef.current = null;
        setStream(null);
        return;
      }

      lastStreamRef.current = null;
      setStream(null);
      const message = getErrorMessage(error);
      setStreamError({
        userText: content,
        message,
        resume:
          returnedId && runId
            ? { conversationId: returnedId, runId }
            : undefined,
      });
      if (error instanceof ApiClientError && error.isRateLimited) {
        toast.error("Rate limit reached", { description: message });
      }
    } finally {
      if (abortRef.current === controller) abortRef.current = null;
    }
  }

  const messages = messagesQuery.data ?? [];
  const lastMessage = messages.at(-1);
  const interrupted =
    !stream &&
    !streamError &&
    lastMessage?.role === "USER" &&
    openedAt - Date.parse(lastMessage.createdAt) < 24 * 60 * 60 * 1000
      ? lastMessage
      : null;

  const showConversation = Boolean(
    hasEverStreamedRef.current ||
      activeConversationId ||
      stream ||
      streamError ||
      lastStreamRef.current,
  );

  function copyTranscript() {
    if (messages.length === 0) return;
    const text = messages
      .map((m) => `${m.role === "USER" ? "You" : "Flux"}: ${m.content}`)
      .join("\n\n");
    navigator.clipboard?.writeText(text).catch(() => undefined);
    toast.success("Conversation copied");
  }

  return (
    <div className="relative flex h-full min-h-0 flex-1 flex-col overflow-hidden">
      {/* Overlaid Frosted Header (transparent at rest, frosted when messages scroll under) */}
      <WorkspaceCenterHeader
        workspaceId={workspaceId}
        scrolledUnder={scrolledUnder}
        canCopyTranscript={messages.length > 0}
        onCopyTranscript={copyTranscript}
        onOpenSettings={onOpenSettings}
        onOpenMemories={onOpenMemories}
        sourcesCount={sourcesCount}
        artifactsCount={artifactsCount}
      />

      {isConversationsPending ? (
        <div className="flex min-h-0 flex-1 flex-col justify-between px-4 pt-[72px] pb-4 sm:px-6">
          <div className="mx-auto my-auto flex w-full max-w-xl flex-col items-center gap-3">
            <Skeleton shape="text" className="h-7 w-56" />
            <SkeletonText lines={2} className="max-w-md" />
          </div>
          <div className="mx-auto w-full max-w-3xl">
            <Skeleton className="h-[52px] w-full rounded-full bg-background-primary-default" />
          </div>
        </div>
      ) : (
        <section
          aria-label="Conversation"
          className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden"
        >
          {showConversation ? (
            activeConversationId &&
            messagesQuery.isPending &&
            !stream &&
            !lastStreamRef.current ? (
              <div className="flex min-h-0 flex-1 items-center justify-center pt-12">
                <LoadingState label="Loading conversation" />
              </div>
            ) : activeConversationId && messagesQuery.isError ? (
              <div className="flex min-h-0 flex-1 items-center justify-center px-6 pt-12">
                <ErrorState
                  title="Could not load this conversation"
                  message={getErrorMessage(messagesQuery.error)}
                  onRetry={() => messagesQuery.refetch()}
                />
              </div>
            ) : (
              <FluxMessageList
                messages={messages}
                stream={
                  stream ??
                  (messagesQuery.isPending ? lastStreamRef.current : null)
                }
                streamError={streamError}
                onRetry={() => {
                  if (streamError) {
                    void send(streamError.userText, streamError.resume);
                  }
                }}
                onContinue={
                  interrupted
                    ? () =>
                        void send(interrupted.content, {
                          conversationId: interrupted.conversationId,
                          runId: interrupted.id,
                        })
                    : undefined
                }
                onOpenSource={(sourceId) => {
                  const src = sources?.find((s) => s.id === sourceId);
                  if (src) setPreviewSource(src);
                }}
                onScrolledUnderChange={setScrolledUnder}
              />
            )
          ) : (
            <div
              onScroll={(event) =>
                setScrolledUnder(event.currentTarget.scrollTop > 4)
              }
              className="flex min-h-0 flex-1 overflow-y-auto px-4 sm:px-6"
            >
              <div className="mx-auto flex min-h-full w-full max-w-2xl flex-col items-center justify-center pt-[68px] pb-6 text-center">
                <h1 className="text-title-2-medium text-balance text-text-primary sm:text-title-1-medium">
                  Ask {workspace?.title ?? "this workspace"}
                </h1>
                <p className="mt-1.5 text-body-regular text-text-secondary">
                  {noSources
                    ? "Connect a document, web page, video, or note to ground every reply."
                    : "Answers cite your connected workspace sources."}
                </p>

                {noSources ? (
                  <button
                    type="button"
                    onClick={() => {
                      setImportDialogOpen(true);
                      setLeftOpen(true);
                    }}
                    className="group mt-6 flex cursor-pointer items-center gap-3.5 rounded-2xl bg-background-primary-default px-4 py-3 text-start shadow-xs transition-colors hover:bg-background-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
                  >
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-background-secondary-default text-foreground-icon-secondary transition-colors group-hover:text-foreground-icon-primary">
                      <RiFileUploadLine className="size-4.5" aria-hidden />
                    </span>
                    <div className="min-w-0">
                      <p className="text-body-medium text-text-primary">
                        Add your first source
                      </p>
                      <p className="text-caption-1-regular text-text-secondary">
                        PDF, spreadsheet, presentation, URL, or YouTube video
                      </p>
                    </div>
                    <RiArrowRightLine
                      className="size-4 shrink-0 text-foreground-icon-tertiary transition-transform group-hover:translate-x-0.5 rtl:rotate-180"
                      aria-hidden
                    />
                  </button>
                ) : (
                  <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
                    {SUGGESTED_PROMPTS.map((item) => (
                      <button
                        key={item.label}
                        type="button"
                        onClick={() => void send(item.prompt)}
                        className="cursor-pointer rounded-full bg-background-primary-default px-3.5 py-2 text-body-regular text-text-secondary shadow-xs transition-colors hover:bg-background-primary-hover hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Bottom Composer Dock */}
          <div className="mx-auto w-full max-w-3xl shrink-0 px-3 pt-1 pb-3 sm:px-5 sm:pb-4">
            <FluxComposer
              isStreaming={stream !== null}
              onSend={(text) => void send(text)}
              onStop={() => abortRef.current?.abort()}
              onOpenImportSource={() => {
                setImportDialogOpen(true);
                setLeftOpen(true);
              }}
              model={effectiveModel}
              onModelChange={setModel}
              webSearch={webSearch}
              onWebSearchChange={setWebSearch}
              sourceCount={sources?.length ?? 0}
              messageCount={messages.length}
            />
          </div>
        </section>
      )}
    </div>
  );
}
