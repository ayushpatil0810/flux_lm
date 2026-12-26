import { and, desc, eq, sql } from "drizzle-orm";
import { db } from "@/server/db";
import {
  conversation,
  learningArtifact,
  message,
  source,
  workspace,
} from "@/server/db/schema";
import { hasSourceContent, sourceListMetadata } from "../source/source.repository";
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
    .select({
      id: workspace.id,
      userId: workspace.userId,
      title: workspace.title,
      description: workspace.description,
      icon: workspace.icon,
      defaultModel: workspace.defaultModel,
      createdAt: workspace.createdAt,
      updatedAt: workspace.updatedAt,
      sourceCount: sql<number>`(select count(*)::int from ${source} where ${source.workspaceId} = ${workspace.id})`,
      artifactCount: sql<number>`(select count(*)::int from ${learningArtifact} where ${learningArtifact.workspaceId} = ${workspace.id})`,
    })
    .from(workspace)
    .where(eq(workspace.userId, userId))
    .orderBy(desc(workspace.updatedAt));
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

export const INITIAL_MESSAGE_COUNT = 12;

/** Read the initial panels in one owner-scoped query, including only the active chat. */
export function getWorkspaceSnapshot(id: string, userId: string) {
  return db.query.workspace.findFirst({
    where: and(eq(workspace.id, id), eq(workspace.userId, userId)),
    with: {
      sources: {
        columns: { content: false, metadata: false },
        extras: {
          metadata: sourceListMetadata.as("metadata"),
          hasContent: hasSourceContent.as("has_content"),
        },
        orderBy: desc(source.createdAt),
        limit: 50,
      },
      artifacts: {
        orderBy: [desc(learningArtifact.createdAt), desc(learningArtifact.id)],
        columns: { content: false },
        // Keep recent previews instant without sending the entire archive.
        extras: {
          content: sql`case when ${learningArtifact.id} in (
            select id from learning_artifact where workspace_id = ${id}
            order by created_at desc, id desc limit 6
          ) then ${learningArtifact.content} end`.as("content"),
        },
      },
      conversations: {
        columns: { id: true },
        orderBy: desc(conversation.updatedAt),
        limit: 1,
        with: {
          messages: {
            orderBy: [desc(message.createdAt), desc(message.id)],
            limit: INITIAL_MESSAGE_COUNT + 1,
          },
        },
      },
    },
  });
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
