import { NextRequest } from "next/server";
import { SUPPORTED_EXTENSIONS, ACCEPTED_FILE_TYPES, getExtension } from "@/lib/parsers";
import { ApiError } from "@/server/utils/api-error";
import { ApiResponse } from "@/server/utils/api-response";
import { asyncHandler } from "@/server/utils/async-handler";
import { getAuthenticatedUser } from "@/server/utils/auth-utils";
import { checkRateLimit } from "@/server/utils/rate-limiter";
import { parseQuery, parseValidatedBody } from "@/server/utils/request";
import { MAX_FILE_BYTES } from "@/lib/constants";
import { receivePart } from "./upload-parts";
import { SourceService } from "./source.service";
import {
  bulkDeleteSourcesSchema,
  createSourceSchema,
  importTextSourceSchema,
  importWebsiteSourceSchema,
  importYoutubeSourceSchema,
  listSourcesQuerySchema,
  updateSourceSchema,
} from "./source.validator";

/**
 * Handles GET /api/sources?workspaceId=...&type=...&status=...&q=...
 * Fetches sources for a specific workspace with optional filtering and search.
 */
export const listSources = asyncHandler(async (req: NextRequest) => {
  const user = await getAuthenticatedUser(req);
  const { searchParams } = new URL(req.url);
  const { workspaceId, ...filters } = parseQuery(
    searchParams,
    listSourcesQuerySchema,
  );

  const sources = await SourceService.getWorkspaceSources(
    workspaceId,
    user.id,
    filters,
  );
  return ApiResponse.success(sources);
});

/**
 * Handles GET /api/sources/[id]
 * Fetches a single source by ID.
 */
export const getSource = asyncHandler(
  async (
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> },
  ) => {
    const user = await getAuthenticatedUser(req);
    const { id } = await params;
    const src = await SourceService.getSourceById(id, user.id);
    return ApiResponse.success(src);
  },
);

/**
 * Handles POST /api/sources
 * Creates a new source.
 */
export const createSource = asyncHandler(async (req: NextRequest) => {
  const user = await getAuthenticatedUser(req);
  await checkRateLimit("source_import:" + user.id, { maxRequests: 15, windowMs: 60_000 });
  const input = await parseValidatedBody(req, createSourceSchema);

  const newSource = await SourceService.createSource(user.id, input);
  return ApiResponse.created(newSource, "Source created successfully");
});

/**
 * Handles POST /api/sources/import/website
 * Imports a website source by scraping content from a URL via Firecrawl.
 */
export const importWebsiteSource = asyncHandler(async (req: NextRequest) => {
  const user = await getAuthenticatedUser(req);
  await checkRateLimit(`source_import:${user.id}`, {
    maxRequests: 15,
    windowMs: 60 * 1000,
  });
  const input = await parseValidatedBody(req, importWebsiteSourceSchema);

  const imported = await SourceService.importWebsiteSource(user.id, input);
  return ApiResponse.created(
    imported,
    "Website source imported successfully",
  );
});

/**
 * Handles POST /api/sources/import/file
 * Imports a document file (txt, md, docx, pptx, xlsx) by parsing text and
 * uploading the binary to Cloudflare R2.
 */
export const importFileSource = asyncHandler(async (req: NextRequest) => {
  const user = await getAuthenticatedUser(req);
  const formData = await req.formData();

  const file = formData.get("file") as File | null;
  const workspaceId = formData.get("workspaceId") as string | null;
  const title = formData.get("title") || undefined;
  if (title && (typeof title !== "string" || title.length > 255)) {
    throw ApiError.badRequest("Invalid title");
  }

  if (!(file instanceof File) || !file.size) {
    throw ApiError.badRequest("File is required");
  }

  if (typeof workspaceId !== "string" || !workspaceId) {
    throw ApiError.badRequest("Workspace ID is required");
  }

  const extension = getExtension(file.name);

  if (!SUPPORTED_EXTENSIONS.includes(extension as never)) {
    throw ApiError.badRequest(
      `Unsupported file type ".${extension}". Supported types: ${SUPPORTED_EXTENSIONS.map((e) => `.${e}`).join(", ")}`,
    );
  }

  if (file.name.length > 255 || /[\\/]/.test(file.name) || /\p{Cc}/u.test(file.name)) {
    throw ApiError.badRequest("Invalid filename");
  }
  if (file.size > MAX_FILE_BYTES) {
    throw ApiError.badRequest("File size must be smaller than 50 MB");
  }

  const multipart = formData.has("uploadId");
  await checkRateLimit((multipart ? "source_parts:" : "source_import:") + user.id, {
    maxRequests: multipart ? 60 : 15, windowMs: 60_000,
  });
  const buffer = multipart
    ? await receivePart(formData, file, workspaceId, user.id)
    : Buffer.from(await file.arrayBuffer());
  if (!buffer) return ApiResponse.success(null, "Part received", 202);

  const imported = await SourceService.importFileSource(user.id, {
    workspaceId,
    title,
    extension,
    file: {
      data: buffer,
      filename: file.name,
      contentType: ACCEPTED_FILE_TYPES[extension as keyof typeof ACCEPTED_FILE_TYPES],
    },
  });

  const metadata = { ...imported.metadata };
  for (const key of ["pages", "sheets", "slides", "docxHtml"]) delete metadata[key];
  return ApiResponse.created({ ...imported, content: null, metadata }, "File source imported successfully");
});

/**
 * Handles POST /api/sources/import/text
 * Imports a raw text or markdown source.
 */
export const importTextSource = asyncHandler(async (req: NextRequest) => {
  const user = await getAuthenticatedUser(req);
  await checkRateLimit(`source_import:${user.id}`, {
    maxRequests: 15,
    windowMs: 60 * 1000,
  });
  const input = await parseValidatedBody(req, importTextSourceSchema);

  const imported = await SourceService.importTextSource(user.id, input);
  return ApiResponse.created(imported, "Text source imported successfully");
});

/**
 * Handles POST /api/sources/import/youtube
 * Imports a YouTube video transcript source.
 */
export const importYoutubeSource = asyncHandler(async (req: NextRequest) => {
  const user = await getAuthenticatedUser(req);
  await checkRateLimit(`source_import:${user.id}`, {
    maxRequests: 15,
    windowMs: 60 * 1000,
  });
  const input = await parseValidatedBody(req, importYoutubeSourceSchema);

  const imported = await SourceService.importYoutubeSource(user.id, input);
  return ApiResponse.created(
    imported,
    "YouTube source imported successfully",
  );
});

/**
 * Handles PATCH /api/sources/[id]
 * Updates an existing source.
 */
export const updateSource = asyncHandler(
  async (
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> },
  ) => {
    const user = await getAuthenticatedUser(req);
    const { id } = await params;
    const input = await parseValidatedBody(req, updateSourceSchema);

    const updated = await SourceService.updateSource(id, user.id, input);
    return ApiResponse.success(updated, "Source updated successfully");
  },
);

/**
 * Handles DELETE /api/sources/[id]
 * Deletes a single source.
 */
export const deleteSource = asyncHandler(
  async (
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> },
  ) => {
    const user = await getAuthenticatedUser(req);
    const { id } = await params;
    await SourceService.deleteSource(id, user.id);
    return ApiResponse.success(null, "Source deleted successfully");
  },
);

/**
 * Handles DELETE /api/sources
 * Bulk deletes multiple sources for a workspace.
 */
export const bulkDeleteSources = asyncHandler(async (req: NextRequest) => {
  const user = await getAuthenticatedUser(req);
  const input = await parseValidatedBody(req, bulkDeleteSourcesSchema);

  const result = await SourceService.bulkDeleteSources(user.id, input);
  return ApiResponse.success(result, "Sources deleted successfully");
});
