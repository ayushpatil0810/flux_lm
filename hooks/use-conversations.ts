import { useQuery } from "@tanstack/react-query";

import {
  apiFetch,
  endpoints,
  queryKeys,
  shouldRetry,
  type Conversation,
  type Message,
} from "@/lib/api";

export function useLatestConversation(workspaceId: string) {
  return useQuery<{ id: string; preview?: Message[] } | null>({
    queryKey: queryKeys.conversations.latest(workspaceId),
    queryFn: async () => {
      const conversations = await apiFetch<Conversation[]>(
        endpoints.conversations.list(workspaceId),
      );
      return conversations[0] ? { id: conversations[0].id } : null;
    },
    staleTime: 30 * 1000, // 30 seconds
    retry: shouldRetry,
  });
}

/** Fetches a conversation's messages in chronological order. */
export function useMessages(conversationId: string | undefined, preview?: Message[]) {
  return useQuery({
    queryKey: queryKeys.conversations.messages(conversationId ?? ""),
    queryFn: () =>
      apiFetch<Message[]>(endpoints.conversations.messages(conversationId!)),
    enabled: Boolean(conversationId),
    placeholderData: preview,
    staleTime: 30 * 60 * 1000, // 30 minutes
    retry: shouldRetry,
  });
}

