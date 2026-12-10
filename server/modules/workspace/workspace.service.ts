import { and, eq } from "drizzle-orm";
import { db } from "@/server/db";
import { workspace } from "@/server/db/schema";
import { ApiError } from "@/server/utils/api-error";
import {
  CreateWorkspaceInput,
  UpdateWorkspaceInput,
} from "./workspace.validator";

/**
 * Retrieves all workspaces belonging to a specific user.
 */
export async function getUserWorkspaces(userId: string) {
  return await db
    .select()
    .from(workspace)
    .where(eq(workspace.userId, userId));
}

/**
 * Retrieves a single workspace by ID after checking user ownership.
 *
 * @throws {ApiError} 404 Not Found if workspace does not exist or user lacks access.
 */
export async function getWorkspaceById(id: string, userId: string) {
  const [ws] = await db
    .select()
    .from(workspace)
    .where(and(eq(workspace.id, id), eq(workspace.userId, userId)))
    .limit(1);

  if (!ws) {
    throw ApiError.notFound("Workspace not found or access denied");
  }
  return ws;
}

/**
 * Creates a new workspace for the given user.
 */
export async function createWorkspace(
  userId: string,
  input: CreateWorkspaceInput,
) {
  const [newWorkspace] = await db
    .insert(workspace)
    .values({
      userId,
      title: input.title,
      description: input.description,
      icon: input.icon,
      defaultModel: input.defaultModel,
    })
    .returning();

  return newWorkspace;
}

/**
 * Updates an existing workspace after verifying user ownership.
 */
export async function updateWorkspace(
  id: string,
  userId: string,
  input: UpdateWorkspaceInput,
) {
  await getWorkspaceById(id, userId);

  const [updated] = await db
    .update(workspace)
    .set(input)
    .where(eq(workspace.id, id))
    .returning();

  return updated || null;
}

/**
 * Deletes a workspace after verifying user ownership.
 */
export async function deleteWorkspace(id: string, userId: string) {
  await getWorkspaceById(id, userId);

  const [deleted] = await db
    .delete(workspace)
    .where(eq(workspace.id, id))
    .returning();

  return deleted || null;
}
