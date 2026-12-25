import { env } from "@/lib/env";
import { logger } from "@/lib/logger";
import {
  deleteVectorsBySourceId,
  deleteVectorsBySourceIds,
  generateEmbeddings,
  upsertVectors,
} from "@/lib/ai";
import {
  chunkPages,
  chunkText,
  extensionToSourceType,
  getYoutubeTranscript,
  parseFile,
} from "@/lib/parsers";
import {
  deleteFromStorage,
  scrapeUrl,
  uploadToStorage,
} from "@/lib/integrations";
import { dispatchInngestWithFallback } from "@/server/utils/inngest-dispatch";
import { INNGEST_EVENTS } from "@/inngest/events";
import { getWorkspaceById } from "@/server/modules/workspace/workspace.service";
import { ApiError } from "@/server/utils/api-error";
import {
  INDEX_BATCH_SIZE,
  SourceChunkRepository,
} from "./source-chunk.repository";
import { SourceRepository } from "./source.repository";
import type { SourceMetadata } from "@/server/db/schema";
import {
  BulkDeleteSourcesInput,
  CreateSourceInput,
  ImportFileSourceInput,
  ImportTextSourceInput,
  ImportWebsiteSourceInput,
  ImportYoutubeSourceInput,
  ListSourcesQuery,
  UpdateSourceInput,
} from "./source.validator";

const log = logger.child({ module: "SourceService" });

/**
 * Returns a user-facing error message that is safe to expose via the API.
 *
 * - In development: appends the raw library error for easier debugging.
 * - In production: returns only the generic public message to avoid leaking
 *   internal infrastructure details (service names, stack traces, etc.).
 *
 * @param error - Caught error from an external library call.
 * @param publicMessage - Safe, generic message to show in all environments.
 */
function sanitizeExternalError(error: unknown, publicMessage: string): string {
  if (env.NODE_ENV !== "production") {
    const detail = error instanceof Error ? error.message : String(error);
    return `${publicMessage}: ${detail}`;
  }
  return publicMessage;
}

/**
 * Service class encapsulating business logic and access control for Source management.
 */
export class SourceService {
  /**
   * Retrieves all sources for a workspace matching optional filters after verifying user ownership.
   *
   * @param workspaceId - Workspace unique identifier.
   * @param userId - Requesting user identifier.
   * @param filters - Optional query filters (type, status, q).
   * @returns Array of source records.
   */
  static async getWorkspaceSources(
    workspaceId: string,
    userId: string,
    filters: Partial<Omit<ListSourcesQuery, "workspaceId">> = {},
  ) {
    // Verify workspace access
    await getWorkspaceById(workspaceId, userId);

    return await SourceRepository.findByWorkspaceId(workspaceId, filters);
  }

  /**
   * Retrieves a single source record by ID after verifying workspace access.
   *
   * @param id - Source unique identifier.
   * @param userId - Requesting user identifier.
   * @returns Source record.
   * @throws {ApiError} 404 Not Found if source is not found or access is denied.
   */
  static async getSourceById(id: string, userId: string) {
    const existingSource = await SourceRepository.findById(id);
    if (!existingSource) {
      throw ApiError.notFound("Source not found");
    }

    // Verify workspace access
    await getWorkspaceById(existingSource.workspaceId, userId);

    return existingSource;
  }

  /**
   * Enqueues source processing in the background (e.g. via Inngest for AI/RAG workflows: chunking & embeddings).
   *
   * @param payload - Payload containing sourceId and workspaceId.
   */
  static async enqueueSourceProcessing(payload: {
    sourceId: string;
    workspaceId: string;
  }) {
    await dispatchInngestWithFallback({
      eventName: INNGEST_EVENTS.SOURCE_CREATED,
      data: {
        sourceId: payload.sourceId,
        workspaceId: payload.workspaceId,
      },
      context: { sourceId: payload.sourceId },
      fallback: () => SourceService.processSourcePipeline(payload.sourceId),
      onFallbackError: (err) =>
        SourceService.markSourceFailed(payload.sourceId, err),
    });
  }

  /**
   * Creates a source record with PENDING status and triggers background processing workflow.
   *
   * @param data - Source creation payload.
   * @returns Newly created source record.
   */
  static async createAndProcessSource(data: CreateSourceInput) {
    const sourceRecord = await SourceRepository.create({
      ...data,
      status: "PENDING",
    });

    await SourceService.enqueueSourceProcessing({
      sourceId: sourceRecord.id,
      workspaceId: sourceRecord.workspaceId,
    });

    return sourceRecord;
  }

  /**
   * Creates a new source after verifying user ownership of the parent workspace.
   *
   * @param userId - Creator user identifier.
   * @param input - Validated source creation payload.
   * @returns Newly created source record.
   */
  static async createSource(userId: string, input: CreateSourceInput) {
    // Verify workspace access
    await getWorkspaceById(input.workspaceId, userId);

    return await SourceService.createAndProcessSource(input);
  }

  /**
   * Imports a website source by scraping content from the target URL via Firecrawl
   * and enqueuing background processing.
   *
   * @param userId - Requesting user identifier.
   * @param input - Validated payload containing workspaceId, URL, and optional title.
   * @returns Newly created website source record with PENDING status.
   * @throws {ApiError} If workspace access is denied or website scraping fails.
   */
  static async importWebsiteSource(
    userId: string,
    input: ImportWebsiteSourceInput,
  ) {
    // Verify workspace access
    await getWorkspaceById(input.workspaceId, userId);

    let scraped;
    try {
      scraped = await scrapeUrl(input.url);
    } catch (error: unknown) {
      throw ApiError.badRequest(
        sanitizeExternalError(error, "Failed to scrape website"),
      );
    }

    const title = input.title?.trim() || scraped.title || input.url;

    return await SourceService.createAndProcessSource({
      workspaceId: input.workspaceId,
      type: "WEBSITE",
      title,
      content: scraped.markdown,
      url: input.url,
      status: "PENDING",
      metadata: {
        ...scraped.metadata,
        importedFrom: input.url,
        ...(scraped.description ? { description: scraped.description } : {}),
      },
    });
  }

  /**
   * Imports a document file source (pdf, txt, md, docx, pptx, xlsx) by extracting
   * text locally, uploading the raw file to Cloudflare R2, and enqueuing
   * background processing.
   *
   * @param userId - Requesting user identifier.
   * @param input - Payload containing workspaceId, extension, file data, and optional title.
   * @returns Newly created source record with PENDING status.
   * @throws {ApiError} If workspace access is denied or file parsing fails.
   */
  static async importFileSource(userId: string, input: ImportFileSourceInput) {
    // Verify workspace access
    await getWorkspaceById(input.workspaceId, userId);

    let parsed;
    try {
      parsed = await parseFile(input.file.data, input.extension);
    } catch (error: unknown) {
      throw ApiError.badRequest(
        sanitizeExternalError(error, "Failed to parse file"),
      );
    }

    if (!parsed.text.trim())
      throw ApiError.badRequest("No readable text was found in this file.");
    const sourceType = extensionToSourceType(input.extension);

    // Upload raw file to Cloudflare R2 storage bucket
    const fileKey = `workspaces/${input.workspaceId}/files/${crypto.randomUUID()}-${input.file.filename}`;
    const storageResult = await uploadToStorage({
      key: fileKey,
      body: input.file.data,
      contentType:
        input.file.contentType ||
        (input.extension === "pdf"
          ? "application/pdf"
          : "application/octet-stream"),
    });

    const title = input.title?.trim() || input.file.filename;

    try {
      return await SourceService.createAndProcessSource({
        workspaceId: input.workspaceId,
        type: sourceType,
        title,
        content: parsed.text.trim(),
        url: storageResult.url,
        status: "PENDING",
        metadata: {
          storageKey: storageResult.key,
          bucket: storageResult.bucket,
          originalFilename: input.file.filename,
          ...(parsed.sectionCount !== undefined
            ? { totalPages: parsed.sectionCount }
            : {}),
          ...(parsed.pages ? { pages: parsed.pages } : {}),
          ...(parsed.sheets ? { sheets: parsed.sheets } : {}),
          ...(parsed.slides ? { slides: parsed.slides } : {}),
          ...(parsed.html ? { docxHtml: parsed.html } : {}),
        },
      });
    } catch (error) {
      try {
        await deleteFromStorage(storageResult.key);
      } catch (cleanupErr) {
        log.warn(
          { err: cleanupErr, key: storageResult.key },
          "Failed to clean up orphaned file from storage",
        );
      }
      throw error;
    }
  }

  /**
   * Imports a raw text or markdown source and enqueues background processing.
   *
   * @param userId - Requesting user identifier.
   * @param input - Payload containing workspaceId, title, content, and optional type.
   * @returns Newly created source record with PENDING status.
   */
  static async importTextSource(userId: string, input: ImportTextSourceInput) {
    // Verify workspace access
    await getWorkspaceById(input.workspaceId, userId);

    return await SourceService.createAndProcessSource({
      workspaceId: input.workspaceId,
      type: input.type || "TEXT",
      title: input.title.trim(),
      content: input.content,
      status: "PENDING",
    });
  }

  /**
   * Imports a YouTube video transcript source by fetching transcript segments & video metadata
   * and enqueuing background processing workflow.
   *
   * @param userId - Requesting user identifier.
   * @param input - Payload containing workspaceId, YouTube URL/Video ID, and optional title.
   * @returns Newly created YOUTUBE source record with PENDING status.
   * @throws {ApiError} If workspace access is denied or YouTube transcript fetching fails.
   */
  static async importYoutubeSource(
    userId: string,
    input: ImportYoutubeSourceInput,
  ) {
    // Verify workspace access
    await getWorkspaceById(input.workspaceId, userId);

    let ytResult;
    try {
      ytResult = await getYoutubeTranscript(input.url);
    } catch (error: unknown) {
      throw ApiError.badRequest(
        sanitizeExternalError(error, "Failed to fetch YouTube transcript"),
      );
    }

    const title = input.title?.trim() || ytResult.title;

    return await SourceService.createAndProcessSource({
      workspaceId: input.workspaceId,
      type: "YOUTUBE",
      title,
      content: ytResult.transcriptText,
      url: ytResult.videoUrl,
      status: "PENDING",
      metadata: {
        videoId: ytResult.videoId,
        authorName: ytResult.authorName,
        thumbnailUrl: ytResult.thumbnailUrl,
        originalUrl: input.url,
      },
    });
  }

  /**
   * Updates source status to PROCESSING.
   *
   * @param sourceId - Source unique identifier.
   */
  static async markSourceProcessing(sourceId: string) {
    return await SourceRepository.update(sourceId, { status: "PROCESSING" });
  }

  /**
   * Marks a source status as FAILED and records the processing error in metadata.
   *
   * @param sourceId - Source unique identifier.
   * @param error - Caught error object or message.
   * @param existingMetadata - Existing source metadata.
   */
  static async markSourceFailed(
    sourceId: string,
    error: unknown,
    existingMetadata?: SourceMetadata | null,
  ) {
    const message = sanitizeExternalError(error, "Source processing failed");

    const metadata =
      existingMetadata ??
      (await SourceRepository.findById(sourceId))?.metadata ??
      {};

    return await SourceRepository.update(sourceId, {
      status: "FAILED",
      metadata: {
        ...metadata,
        processingError: message,
      },
    });
  }

  static async prepareChunks(sourceId: string) {
    const source = await SourceRepository.findById(sourceId);
    if (!source?.content?.trim()) throw new Error("No extractable content");
    const pages = source.metadata?.pages;
    const chunks = pages?.length
      ? chunkPages(pages)
      : chunkText(source.content);
    if (!chunks.length) throw new Error("No chunks were generated");
    await SourceChunkRepository.replace(sourceId, chunks);
    return {
      id: sourceId,
      title: source.title,
      type: source.type,
      workspaceId: source.workspaceId,
      count: chunks.length,
    };
  }

  static async indexBatch(
    source: Awaited<ReturnType<typeof SourceService.prepareChunks>>,
    offset: number,
  ) {
    const chunks = await SourceChunkRepository.batch(source.id, offset);
    if (!chunks.length) throw new Error("Source chunks are unavailable");
    const vectors = await generateEmbeddings(
      chunks.map((chunk) => chunk.content),
    );
    await upsertVectors(
      chunks.map((chunk, index) => ({
        id: chunk.id,
        values: vectors[index],
        metadata: {
          workspaceId: source.workspaceId,
          sourceId: source.id,
          chunkId: chunk.id,
          chunkIndex: chunk.index,
          sourceTitle: source.title,
          sourceType: source.type,
          text: chunk.content.slice(0, 35000),
          ...(chunk.metadata?.page ? { page: chunk.metadata.page } : {}),
        },
      })),
    );
  }

  static async markReady(sourceId: string, chunkCount: number) {
    const source = await SourceRepository.findById(sourceId);
    if (!source) throw ApiError.notFound("Source not found");
    const metadata = {
      ...source.metadata,
      chunkCount,
      indexedAt: new Date().toISOString(),
    };
    delete metadata.pages;
    delete metadata.processingError;
    await SourceRepository.update(sourceId, { status: "READY", metadata });
  }

  static async processSourcePipeline(sourceId: string) {
    await SourceService.markSourceProcessing(sourceId);
    const source = await SourceService.prepareChunks(sourceId);
    for (let offset = 0; offset < source.count; offset += INDEX_BATCH_SIZE) {
      await SourceService.indexBatch(source, offset);
    }
    await SourceService.markReady(sourceId, source.count);
  }

  /**
   * Removes source vectors from Pinecone and deletes chunks from database.
   *
   * @param workspaceId - Workspace unique identifier.
   * @param sourceId - Source unique identifier.
   */
  static async removeSourceFromIndex(workspaceId: string, sourceId: string) {
    await deleteVectorsBySourceId(sourceId);
    await SourceChunkRepository.deleteBySourceId(sourceId);
  }

  /**
   * Removes source vectors from Pinecone and deletes chunks from database for multiple sources in bulk.
   *
   * @param workspaceId - Workspace unique identifier.
   * @param sourceIds - Array of source unique identifiers.
   */
  static async removeSourcesFromIndex(
    workspaceId: string,
    sourceIds: string[],
  ) {
    if (sourceIds.length === 0) return;
    await deleteVectorsBySourceIds(sourceIds);
    await SourceChunkRepository.deleteBySourceIds(sourceIds);
  }

  /**
   * Updates a source record after verifying user ownership.
   *
   * @param id - Source unique identifier.
   * @param userId - Requesting user identifier.
   * @param input - Validated update payload.
   * @returns Updated source record.
   */
  static async updateSource(
    id: string,
    userId: string,
    input: UpdateSourceInput,
  ) {
    // Verify existence & workspace access
    await SourceService.getSourceById(id, userId);

    return await SourceRepository.update(id, input);
  }

  /**
   * Deletes a source record after verifying user ownership.
   *
   * @param id - Source unique identifier.
   * @param userId - Requesting user identifier.
   * @returns Deleted source record.
   */
  static async deleteSource(id: string, userId: string) {
    // Verify existence & workspace access
    const existingSource = await SourceService.getSourceById(id, userId);

    await SourceService.removeSourceFromIndex(existingSource.workspaceId, id);

    if (existingSource.metadata?.storageKey) {
      try {
        await deleteFromStorage(existingSource.metadata.storageKey as string);
      } catch (err) {
        log.warn({ err, sourceId: id }, "Failed to delete file from storage");
      }
    }

    return await SourceRepository.delete(id);
  }

  /**
   * Bulk deletes multiple sources belonging to a workspace after verifying user ownership.
   *
   * @param userId - Requesting user identifier.
   * @param input - Validated bulk delete payload (workspaceId and ids array).
   * @returns Summary object containing count and deleted IDs.
   */
  static async bulkDeleteSources(
    userId: string,
    input: BulkDeleteSourcesInput,
  ) {
    // Verify workspace access
    await getWorkspaceById(input.workspaceId, userId);

    const ids = await SourceRepository.ownedIds(input.workspaceId, input.ids);
    if (ids.length !== new Set(input.ids).size)
      throw ApiError.notFound("Source not found");
    await SourceService.removeSourcesFromIndex(input.workspaceId, ids);

    const deleted = await SourceRepository.deleteMany(input.workspaceId, ids);

    for (const item of deleted) {
      if (item.metadata?.storageKey) {
        try {
          await deleteFromStorage(item.metadata.storageKey as string);
        } catch (err) {
          log.warn(
            { err, sourceId: item.id },
            "Failed to delete file from storage in bulk delete",
          );
        }
      }
    }

    return {
      deletedCount: deleted.length,
      deletedIds: deleted.map((s) => s.id),
    };
  }
}
