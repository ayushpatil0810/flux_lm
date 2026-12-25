import { UPLOAD_PART_BYTES } from "@/lib/constants";
import {
  keepPreviousData,
  useIsMutating,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  apiFetch,
  endpoints,
  queryKeys,
  shouldRetry,
  type Source,
  type SourceListFilters,
} from "@/lib/api";

/** Builds a temporary optimistic Source placeholder shown while the real one is being created. */
function optimisticSource(
  overrides: Partial<Source> & { title: string; type: Source["type"] },
): Source {
  return {
    id: `optimistic-${Date.now()}`,
    workspaceId: "",
    status: "PENDING",
    content: null,
    url: null,
    metadata: null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    ...overrides,
  };
}

const PROCESSING_STATUSES = new Set(["PENDING", "PROCESSING"]);

/**
 * Lists sources for a workspace with optional type/status/search filters.
 * Polls gently while any visible source is still being processed, so
 * imports appear to settle into Ready on their own. Keeps previous data
 * while filter changes refetch to avoid flashing empty states.
 */
export function useSources(
  workspaceId: string,
  filters: SourceListFilters = {},
  options?: { enabled?: boolean },
) {
  const isMutating = useIsMutating();

  return useQuery({
    queryKey: queryKeys.sources.list(workspaceId, filters),
    queryFn: () =>
      apiFetch<Source[]>(endpoints.sources.list(workspaceId, filters)),
    enabled: options?.enabled ?? true,
    staleTime: 60 * 1000,
    retry: shouldRetry,
    placeholderData: keepPreviousData,
    refetchInterval: (query) => {
      // Pause polling if we are currently importing a source to prevent
      // background fetches from overwriting optimistic placeholders.
      if (isMutating > 0) return false;

      const sources = query.state.data;
      return sources?.some((source) => PROCESSING_STATUSES.has(source.status))
        ? 4000
        : false;
    },
  });
}

function useInvalidateSources(workspaceId: string) {
  const queryClient = useQueryClient();
  return () =>
    queryClient.invalidateQueries({
      queryKey: queryKeys.sources.all(workspaceId),
    });
}

/**
 * Swaps the optimistic placeholder (identified by its temporary id) for the
 * real Source returned by the server. Called in onSuccess so the item never
 * disappears between the optimistic write and the background invalidation.
 */
function useReplaceOptimisticSource(workspaceId: string) {
  const queryClient = useQueryClient();
  return (realSource: Source, optimisticId: string) => {
    queryClient.setQueriesData<Source[]>(
      { queryKey: queryKeys.sources.all(workspaceId) },
      (old) =>
        old?.map((s) => (s.id === optimisticId ? realSource : s)) ?? [
          realSource,
        ],
    );
  };
}

export function useImportWebsiteSource(workspaceId: string) {
  const queryClient = useQueryClient();
  const invalidate = useInvalidateSources(workspaceId);
  const replaceOptimistic = useReplaceOptimisticSource(workspaceId);
  return useMutation({
    mutationFn: (input: { url: string; title?: string }) =>
      apiFetch<Source>(endpoints.sources.importWebsite(), {
        method: "POST",
        json: { workspaceId, ...input },
      }),
    onMutate: async (input) => {
      await queryClient.cancelQueries({
        queryKey: queryKeys.sources.all(workspaceId),
      });
      const previous = queryClient.getQueriesData<Source[]>({
        queryKey: queryKeys.sources.all(workspaceId),
      });
      const placeholder = optimisticSource({
        title: input.title ?? input.url,
        type: "WEBSITE",
        workspaceId,
      });
      queryClient.setQueriesData<Source[]>(
        { queryKey: queryKeys.sources.all(workspaceId) },
        (old) => [placeholder, ...(old ?? [])],
      );
      return { previous, optimisticId: placeholder.id };
    },
    onSuccess: (realSource, _input, context) => {
      if (context?.optimisticId)
        replaceOptimistic(realSource, context.optimisticId);
    },
    onError: (_err, _input, context) => {
      context?.previous?.forEach(([key, data]) =>
        queryClient.setQueryData(key, data),
      );
    },
    onSettled: invalidate,
  });
}

export function useImportYoutubeSource(workspaceId: string) {
  const queryClient = useQueryClient();
  const invalidate = useInvalidateSources(workspaceId);
  const replaceOptimistic = useReplaceOptimisticSource(workspaceId);
  return useMutation({
    mutationFn: (input: { url: string; title?: string }) =>
      apiFetch<Source>(endpoints.sources.importYoutube(), {
        method: "POST",
        json: { workspaceId, ...input },
      }),
    onMutate: async (input) => {
      await queryClient.cancelQueries({
        queryKey: queryKeys.sources.all(workspaceId),
      });
      const previous = queryClient.getQueriesData<Source[]>({
        queryKey: queryKeys.sources.all(workspaceId),
      });
      const placeholder = optimisticSource({
        title: input.title ?? input.url,
        type: "YOUTUBE",
        workspaceId,
      });
      queryClient.setQueriesData<Source[]>(
        { queryKey: queryKeys.sources.all(workspaceId) },
        (old) => [placeholder, ...(old ?? [])],
      );
      return { previous, optimisticId: placeholder.id };
    },
    onSuccess: (realSource, _input, context) => {
      if (context?.optimisticId)
        replaceOptimistic(realSource, context.optimisticId);
    },
    onError: (_err, _input, context) => {
      context?.previous?.forEach(([key, data]) =>
        queryClient.setQueryData(key, data),
      );
    },
    onSettled: invalidate,
  });
}

export function useImportTextSource(workspaceId: string) {
  const queryClient = useQueryClient();
  const invalidate = useInvalidateSources(workspaceId);
  const replaceOptimistic = useReplaceOptimisticSource(workspaceId);
  return useMutation({
    mutationFn: (input: {
      title: string;
      content: string;
      type?: "TEXT" | "MARKDOWN";
    }) =>
      apiFetch<Source>(endpoints.sources.importText(), {
        method: "POST",
        json: { workspaceId, ...input },
      }),
    onMutate: async (input) => {
      await queryClient.cancelQueries({
        queryKey: queryKeys.sources.all(workspaceId),
      });
      const previous = queryClient.getQueriesData<Source[]>({
        queryKey: queryKeys.sources.all(workspaceId),
      });
      const sourceType: Source["type"] =
        input.type === "MARKDOWN" ? "MARKDOWN" : "TEXT";
      const placeholder = optimisticSource({
        title: input.title,
        type: sourceType,
        workspaceId,
      });
      queryClient.setQueriesData<Source[]>(
        { queryKey: queryKeys.sources.all(workspaceId) },
        (old) => [placeholder, ...(old ?? [])],
      );
      return { previous, optimisticId: placeholder.id };
    },
    onSuccess: (realSource, _input, context) => {
      if (context?.optimisticId)
        replaceOptimistic(realSource, context.optimisticId);
    },
    onError: (_err, _input, context) => {
      context?.previous?.forEach(([key, data]) =>
        queryClient.setQueryData(key, data),
      );
    },
    onSettled: invalidate,
  });
}

export function useImportFileSource(workspaceId: string) {
  const queryClient = useQueryClient();
  const invalidate = useInvalidateSources(workspaceId);
  const replaceOptimistic = useReplaceOptimisticSource(workspaceId);
  return useMutation({
    mutationFn: async ({ file, title }: { file: File; title?: string; extension: string }) => {
      const formData = new FormData();
      formData.set("workspaceId", workspaceId);
      if (title) formData.set("title", title);
      const endpoint = endpoints.sources.importFile();
      let offset = 0;
      if (file.size > UPLOAD_PART_BYTES) {
        formData.set("uploadId", crypto.randomUUID());
        formData.set("size", String(file.size));
        while (offset + UPLOAD_PART_BYTES < file.size) {
          formData.set("offset", String(offset));
          formData.set("file", file.slice(offset, offset + UPLOAD_PART_BYTES), file.name);
          await apiFetch(endpoint, { method: "POST", formData });
          offset += UPLOAD_PART_BYTES;
        }
        formData.set("offset", String(offset));
      }
      formData.set("file", file.slice(offset), file.name);
      return apiFetch<Source>(endpoint, { method: "POST", formData });
    },
    onMutate: async (input) => {
      await queryClient.cancelQueries({
        queryKey: queryKeys.sources.all(workspaceId),
      });
      const previous = queryClient.getQueriesData<Source[]>({
        queryKey: queryKeys.sources.all(workspaceId),
      });
      const ext = input.extension.toLowerCase();
      const sourceType: Source["type"] =
        ext === "pdf" ? "PDF" : ext === "md" ? "MARKDOWN" : "TEXT";
      const placeholder = optimisticSource({
        title: input.title ?? input.file.name.replace(/\.[^.]+$/, ""),
        type: sourceType,
        workspaceId,
      });
      queryClient.setQueriesData<Source[]>(
        { queryKey: queryKeys.sources.all(workspaceId) },
        (old) => [placeholder, ...(old ?? [])],
      );
      return { previous, optimisticId: placeholder.id };
    },
    onSuccess: (realSource, _input, context) => {
      if (context?.optimisticId)
        replaceOptimistic(realSource, context.optimisticId);
    },
    onError: (_err, _input, context) => {
      context?.previous?.forEach(([key, data]) =>
        queryClient.setQueryData(key, data),
      );
    },
    onSettled: invalidate,
  });
}

export function useRenameSource(workspaceId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: { sourceId: string; title: string }) =>
      apiFetch<Source>(endpoints.sources.detail(input.sourceId), {
        method: "PATCH",
        json: { title: input.title },
      }),
    onMutate: async ({ sourceId, title }) => {
      await queryClient.cancelQueries({
        queryKey: queryKeys.sources.all(workspaceId),
      });

      const previous = queryClient.getQueriesData<Source[]>({
        queryKey: queryKeys.sources.all(workspaceId),
      });

      queryClient.setQueriesData<Source[]>(
        { queryKey: queryKeys.sources.all(workspaceId) },
        (old) => old?.map((s) => (s.id === sourceId ? { ...s, title } : s)),
      );

      return { previous };
    },
    onSuccess: (source) => queryClient.setQueryData(queryKeys.sources.detail(source.id), source),
    onError: (err, newSource, context) => {
      if (context?.previous) {
        context.previous.forEach(([queryKey, data]) => {
          queryClient.setQueryData(queryKey, data);
        });
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.sources.all(workspaceId),
      });
    },
  });
}

export function useDeleteSource(workspaceId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (sourceId: string) =>
      apiFetch<null>(endpoints.sources.detail(sourceId), {
        method: "DELETE",
      }),
    onMutate: async (sourceId) => {
      await queryClient.cancelQueries({
        queryKey: queryKeys.sources.all(workspaceId),
      });

      const previous = queryClient.getQueriesData<Source[]>({
        queryKey: queryKeys.sources.all(workspaceId),
      });

      queryClient.setQueriesData<Source[]>(
        { queryKey: queryKeys.sources.all(workspaceId) },
        (old) => old?.filter((s) => s.id !== sourceId),
      );

      return { previous };
    },
    onError: (err, sourceId, context) => {
      if (context?.previous) {
        context.previous.forEach(([queryKey, data]) => {
          queryClient.setQueryData(queryKey, data);
        });
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.sources.all(workspaceId),
      });
    },
  });
}

