import { NextRequest } from "next/server";
import { ApiResponse } from "@/server/utils/api-response";
import { asyncHandler } from "@/server/utils/async-handler";
import { getAuthenticatedUser } from "@/server/utils/auth-utils";
import { parseValidatedBody } from "@/server/utils/request";
import * as memoryService from "./memory.service";
import { createMemorySchema, updateMemorySchema } from "./memory.validator";

/**
 * Handles GET /api/memories
 * Fetches all memories for the authenticated user.
 */
export const listMemoriesHandler = asyncHandler(async (req: NextRequest) => {
  const user = await getAuthenticatedUser(req);
  const memories = await memoryService.getUserMemories(user.id);
  return ApiResponse.success(memories);
});

/**
 * Handles POST /api/memories
 * Manually creates a new memory for the authenticated user.
 */
export const createMemoryHandler = asyncHandler(async (req: NextRequest) => {
  const user = await getAuthenticatedUser(req);
  const input = await parseValidatedBody(req, createMemorySchema);

  const newMemory = await memoryService.createMemory(user.id, input);
  return ApiResponse.created(newMemory, "Memory created successfully");
});

/**
 * Handles PATCH /api/memories/[id]
 * Updates an existing memory's text.
 */
export const updateMemoryHandler = asyncHandler(
  async (
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> },
  ) => {
    const user = await getAuthenticatedUser(req);
    const { id } = await params;
    const input = await parseValidatedBody(req, updateMemorySchema);

    const updated = await memoryService.updateMemory(id, user.id, input);
    return ApiResponse.success(updated, "Memory updated successfully");
  },
);

/**
 * Handles DELETE /api/memories/[id]
 * Deletes a specific memory.
 */
export const deleteMemoryHandler = asyncHandler(
  async (
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> },
  ) => {
    const user = await getAuthenticatedUser(req);
    const { id } = await params;
    await memoryService.deleteMemory(id, user.id);
    return ApiResponse.success(null, "Memory deleted successfully");
  },
);
