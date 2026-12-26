"use client";

import * as React from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Add01Icon } from "@/components/foundations/icons";

import {
  ApiClientError,
  apiFetch,
  endpoints,
  getErrorMessage,
  queryKeys,
  streamWorkspaceChat,
  type ChatModel,
  type CitationMetadata,
  type Message,
} from "@/lib/api";
import { CHAT_MODEL, CHAT_MODELS } from "@/lib/constants";
import { useLatestConversation, useMessages } from "@/hooks/use-conversations";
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
  "Summarize the main findings.",
  "Where do the sources disagree?",
  "Which claims need more evidence?",
];

export interface FluxChatViewProps {
  workspaceId: string;
  onOpenSettings: () => void;
  onOpenMemories: () => void;
}

export function FluxChatView({
  workspaceId,
  onOpenSettings,
  onOpenMemories,
}: FluxChatViewProps) {
  const queryClient = useQueryClient();
  const { setLeftOpen, setImportDialogOpen } = useWorkspacePanel();
  const { setPreviewSource } = useWorkspacePreview();

  const { data: workspace } = useWorkspaceContext();
  const { data: latestConversation, isPending: isConversationsPending } =
    useLatestConversation(workspaceId);
  const { data: sources } = useSources(workspaceId);

  const ready = sources?.filter((source) => source.status === "READY") ?? [];
  const [sourceIds, setSourceIds] = React.useState<string[]>();
  const noSources = ready.length === 0;

  const [selectedConversationId, setSelectedConversationId] = React.useState<
    string | undefined
  >(undefined);
  const [scrolledUnder, setScrolledUnder] = React.useState(false);

  const activeConversationId =
    selectedConversationId ?? latestConversation?.id;

  const messagesQuery = useMessages(
    activeConversationId,
    activeConversationId === latestConversation?.id
      ? latestConversation?.preview
      : undefined,
  );

  const [model, setModel] = React.useState<ChatModel | null>(null);
  const [webSearch, setWebSearch] = React.useState(false);
  const [stream, setStream] = React.useState<StreamState | null>(null);
  const [streamError, setStreamError] = React.useState<StreamError | null>(
    null,
  );
  const abortRef = React.useRef<AbortController | null>(null);
  const [openedAt] = React.useState(Date.now);

  const effectiveModel: ChatModel =
    model ?? (CHAT_MODELS.find((m) => m === workspace?.defaultModel) ?? CHAT_MODEL);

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

    setStreamError(null);
    let current: StreamState = {
      userText: content,
      assistantText: "",
      isStreaming: true,
    };
    setStream(current);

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
            webSearch: !sourceIds && webSearch,
            sourceIds,
          },
          {
            signal: controller.signal,
            onProgress(stage) {
              if (abortRef.current !== controller) return;
              current = { ...current, stage };
              setStream(current);
            },
            onChunk(chunk) {
              if (abortRef.current !== controller) return;
              current = { ...current, assistantText: current.assistantText + chunk };
              setStream(current);
            },
          },
        );

      if (abortRef.current !== controller) return;
      const targetId =
        returnedId ?? resume?.conversationId ?? activeConversationId;
      const { assistantText } = current;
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
        setStream(null);
        return;
      }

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

  const openSource = React.useCallback((citation: CitationMetadata) => {
    const src = sources?.find((s) => s.id === citation.sourceId);
    if (!src) return toast.error("This source is no longer available");
    setPreviewSource(src, citation);
  }, [sources, setPreviewSource]);

  const messages = messagesQuery.data ?? [];
  const lastMessage = messages.at(-1);
  const interrupted =
    !stream &&
    !streamError &&
    lastMessage?.role === "USER" &&
    openedAt - Date.parse(lastMessage.createdAt) < 24 * 60 * 60 * 1000
      ? lastMessage
      : null;

  const showConversation = Boolean(activeConversationId || stream || streamError);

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
      <WorkspaceCenterHeader
        workspaceId={workspaceId}
        scrolledUnder={scrolledUnder}
        canCopyTranscript={messages.length > 0 && !messagesQuery.isPlaceholderData}
        onCopyTranscript={copyTranscript}
        onOpenSettings={onOpenSettings}
        onOpenMemories={onOpenMemories}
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
            !stream ? (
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
                stream={stream}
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
                onOpenSource={openSource}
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
              <div className="mx-auto flex min-h-full w-full max-w-xl flex-col items-center justify-center gap-5 pt-[68px] pb-6 text-center">
                <div className="flex flex-col gap-1.5">
                  <h1 className="text-title-2-medium text-balance text-text-primary sm:text-title-1-medium">
                    What do you want to find out?
                  </h1>
                  <p className="text-body-regular text-text-secondary">
                    {noSources
                      ? "Ask a question or add material to research."
                      : sourceIds ? "Answers will use only the sources you selected." : "Ask about your sources or start with a question below."}
                  </p>
                </div>

                {noSources ? (
                  <button
                    type="button"
                    onClick={() => {
                      setImportDialogOpen(true);
                      setLeftOpen(true);
                    }}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-background-primary-default px-4 py-2 text-body-regular text-text-secondary shadow-xs transition-colors hover:bg-background-primary-hover hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
                  >
                    <Add01Icon className="size-4" aria-hidden />
                    <span>Add a source</span>
                  </button>
                ) : (
                  <div className="flex flex-wrap items-center justify-center gap-2">
                    {SUGGESTED_PROMPTS.map((item) => (
                      <button
                        key={item}
                        type="button"
                        onClick={() => void send(item)}
                        className="cursor-pointer rounded-full bg-background-primary-default px-3.5 py-2 text-body-regular text-text-secondary shadow-xs transition-colors hover:bg-background-primary-hover hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          <div className="mx-auto w-full max-w-3xl shrink-0 px-3 pt-1 pb-2 sm:px-5">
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
              sources={ready}
              sourceIds={sourceIds}
              onSelectSources={setSourceIds}
            />
          </div>
        </section>
      )}
    </div>
  );
}
