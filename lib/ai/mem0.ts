import { MemoryClient, MemoryNotFoundError } from "mem0ai";
import { logger } from "@/lib/logger";
import { env } from "@/lib/env";

// Lazily initialize the Mem0 client so missing optional MEM0_API_KEY does not throw at import time.
let client: MemoryClient | null = null;

function getMem0Client(): MemoryClient {
  if (!client) {
    client = new MemoryClient({
      apiKey: env.MEM0_API_KEY || "",
    });
  }
  return client;
}

/**
 * Searches the user's long-term memory for relevant context.
 * Returns an array of memory objects if found.
 */
export async function searchUserMemories(
  userId: string,
  query: string,
  workspaceId: string,
) {
  if (!env.MEM0_API_KEY) {
    logger.warn({ userId }, "[Mem0] MEM0_API_KEY not set. Skipping search.");
    return [] as { memory: string }[];
  }

  try {
    const response = await getMem0Client().search(query, {
      filters: { user_id: userId },
    });
    return response.results
      .filter((result) => {
        const metadata: unknown = result.metadata;
        if (!metadata || typeof metadata !== "object") return true;
        if ("source" in metadata && metadata.source === "learned") {
          return "workspaceId" in metadata && metadata.workspaceId === workspaceId;
        }
        return !("workspaceId" in metadata) || metadata.workspaceId === workspaceId;
      })
      .map((result) => ({ memory: result.memory || "" }));
  } catch (error) {
    logger.error({ userId, error }, "[Mem0] Failed to search user memories.");
    return [] as { memory: string }[];
  }
}

/**
 * Adds new conversational messages to the user's long-term memory.
 * Mem0 automatically infers facts, preferences, and context to store.
 */
export async function addMemoriesFromMessages(
  userId: string,
  messages: { role: string; content: string }[],
  metadata?: Record<string, unknown>,
) {
  if (!env.MEM0_API_KEY) {
    logger.warn({ userId }, "[Mem0] MEM0_API_KEY not set. Skipping addition.");
    return;
  }

  try {
    const formattedMessages = messages.map((msg) => ({
      role: msg.role as "user" | "assistant",
      content: msg.content,
    }));

    await getMem0Client().add(formattedMessages, {
      userId,
      metadata,
    });

    logger.info({ userId }, "[Mem0] Successfully added memories.");
  } catch (error) {
    logger.error({ userId, error }, "[Mem0] Failed to add memories.");
  }
}

/**
 * Retrieves all memories for a specific user.
 */
export async function getUserMemories(userId: string) {
  if (!env.MEM0_API_KEY) {
    logger.warn({ userId }, "[Mem0] MEM0_API_KEY not set. Skipping list.");
    return [];
  }

  try {
    const response = await getMem0Client().getAll({ filters: { user_id: userId } });
    return response.results;
  } catch (error) {
    logger.error({ userId, error }, "[Mem0] Failed to get user memories.");
    throw error;
  }
}

/**
 * Retrieves a specific memory by ID only if it belongs to the given user.
 */
export async function getUserMemoryById(memoryId: string, userId: string) {
  if (!env.MEM0_API_KEY) {
    logger.warn(
      { memoryId, userId },
      "[Mem0] MEM0_API_KEY not set. Skipping lookup.",
    );
    return null;
  }

  try {
    const memory = await getMem0Client().get(memoryId);
    const ownerId =
      memory.userId ?? (memory as { user_id?: string }).user_id;

    if (ownerId !== undefined) {
      return ownerId === userId ? memory : null;
    }

    const userMemories = await getUserMemories(userId);
    return userMemories.find((item) => item.id === memoryId) ?? null;
  } catch (error) {
    if (error instanceof MemoryNotFoundError) {
      return null;
    }
    logger.error(
      { memoryId, userId, error },
      "[Mem0] Failed to get memory by ID.",
    );
    throw error;
  }
}

/**
 * Manually adds a specific memory for a user.
 */
export async function addMemory(userId: string, text: string) {
  if (!env.MEM0_API_KEY) {
    logger.warn({ userId }, "[Mem0] MEM0_API_KEY not set. Skipping add.");
    return null;
  }

  try {
    const response = await getMem0Client().add([{ role: "user", content: text }], {
      userId,
    });
    return response;
  } catch (error) {
    logger.error({ userId, error }, "[Mem0] Failed to add user memory.");
    throw error;
  }
}

/**
 * Updates a specific memory by its ID.
 */
export async function updateUserMemory(memoryId: string, text: string) {
  if (!env.MEM0_API_KEY) {
    logger.warn({ memoryId }, "[Mem0] MEM0_API_KEY not set. Skipping update.");
    return null;
  }

  try {
    const response = await getMem0Client().update(memoryId, { text });
    return response;
  } catch (error) {
    logger.error({ memoryId, error }, "[Mem0] Failed to update memory.");
    throw error;
  }
}

/**
 * Deletes a specific memory by its ID.
 */
export async function deleteUserMemory(memoryId: string) {
  if (!env.MEM0_API_KEY) {
    logger.warn({ memoryId }, "[Mem0] MEM0_API_KEY not set. Skipping delete.");
    return null;
  }

  try {
    const response = await getMem0Client().delete(memoryId);
    return response;
  } catch (error) {
    logger.error({ memoryId, error }, "[Mem0] Failed to delete memory.");
    throw error;
  }
}
