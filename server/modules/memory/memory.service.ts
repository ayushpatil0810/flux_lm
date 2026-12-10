import {
  getUserMemories as fetchUserMemories,
  getUserMemoryById,
  addMemory,
  updateUserMemory,
  deleteUserMemory,
} from "@/lib/ai";
import { ApiError } from "@/server/utils/api-error";
import { CreateMemoryInput, UpdateMemoryInput } from "./memory.validator";

/**
 * Retrieves all memories for a user.
 */
export async function getUserMemories(userId: string) {
  try {
    return await fetchUserMemories(userId);
  } catch {
    throw ApiError.internal("Failed to retrieve user memories");
  }
}

/**
 * Creates a new memory for a user manually.
 */
export async function createMemory(userId: string, input: CreateMemoryInput) {
  try {
    const memory = await addMemory(userId, input.text);
    if (!memory) {
      throw ApiError.internal(
        "Memory creation returned no data, check MEM0_API_KEY",
      );
    }
    return memory;
  } catch (error: unknown) {
    if (error instanceof ApiError) throw error;
    throw ApiError.internal("Failed to create memory");
  }
}

/**
 * Updates an existing memory after verifying ownership.
 */
export async function updateMemory(
  memoryId: string,
  userId: string,
  input: UpdateMemoryInput,
) {
  try {
    const existing = await getUserMemoryById(memoryId, userId);
    if (!existing) {
      throw ApiError.notFound("Memory not found");
    }

    const updated = await updateUserMemory(memoryId, input.text);
    if (!updated) {
      throw ApiError.internal(
        "Memory update returned no data, check MEM0_API_KEY",
      );
    }
    return updated;
  } catch (error: unknown) {
    if (error instanceof ApiError) throw error;
    throw ApiError.internal("Failed to update memory");
  }
}

/**
 * Deletes a memory by its ID after verifying ownership.
 */
export async function deleteMemory(memoryId: string, userId: string) {
  try {
    const existing = await getUserMemoryById(memoryId, userId);
    if (!existing) {
      throw ApiError.notFound("Memory not found");
    }

    const response = await deleteUserMemory(memoryId);
    if (!response) {
      throw ApiError.internal(
        "Memory deletion returned no data, check MEM0_API_KEY",
      );
    }
    return response;
  } catch (error: unknown) {
    if (error instanceof ApiError) throw error;
    throw ApiError.internal("Failed to delete memory");
  }
}
