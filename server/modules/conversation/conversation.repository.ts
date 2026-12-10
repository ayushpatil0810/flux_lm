import { db } from "@/server/db";
import { conversation, message } from "@/server/db/schema";
import { and, desc, eq, sql } from "drizzle-orm";
import {
  CreateConversationInput,
  RepositoryAddMessageInput,
} from "./conversation.types";

/**
 * Repository class managing direct database operations for `conversation` and `message` tables via Drizzle ORM.
 */
export class ConversationRepository {
  /**
   * Retrieves all conversations for a specific workspace ordered by updatedAt descending.
   *
   * @param workspaceId - Workspace unique identifier.
   * @returns Array of conversation records.
   */
  static async findByWorkspaceId(workspaceId: string) {
    return await db
      .select()
      .from(conversation)
      .where(eq(conversation.workspaceId, workspaceId))
      .orderBy(desc(conversation.updatedAt));
  }

  /**
   * Queries a conversation record by unique ID.
   *
   * @param id - Conversation unique identifier.
   * @returns Conversation record or null if not found.
   */
  static async findById(id: string, workspaceId?: string) {
    const [result] = await db
      .select()
      .from(conversation)
      .where(and(eq(conversation.id, id),
        workspaceId === undefined ? undefined : eq(conversation.workspaceId, workspaceId)))
      .limit(1);

    return result || null;
  }

  /**
   * Creates a new conversation record.
   *
   * @param input - Creation payload containing workspaceId and optional title.
   * @returns Newly inserted conversation record.
   */
  static async create(input: CreateConversationInput) {
    const [newConv] = await db
      .insert(conversation)
      .values({
        workspaceId: input.workspaceId,
        title: input.title || "New Chat",
      })
      .returning();

    return newConv;
  }

  /**
   * Updates fields of an existing conversation record (e.g. title).
   *
   * @param id - Conversation unique identifier.
   * @param input - Partial conversation fields to update.
   * @returns Updated conversation record or null.
   */
  static async update(id: string, input: { title?: string; summary?: string }) {
    const [updated] = await db
      .update(conversation)
      .set({
        ...input,
        updatedAt: new Date(),
      })
      .where(eq(conversation.id, id))
      .returning();

    return updated || null;
  }

  /**
   * Updates conversation rolling summary, summary message count, and timestamp.
   *
   * @param id - Conversation unique identifier.
   * @param summary - Rolling summary string.
   * @returns Updated conversation record.
   */
  static async updateSummary(id: string, summary: string) {
    const [updated] = await db
      .update(conversation)
      .set({
        summary,
        summaryMessageCount: 0,
        summarizedAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(conversation.id, id))
      .returning();

    return updated || null;
  }

  /**
   * Deletes a conversation record (cascades to messages).
   *
   * @param id - Conversation unique identifier.
   * @returns Deleted conversation record or null.
   */
  static async delete(id: string) {
    const [deleted] = await db
      .delete(conversation)
      .where(eq(conversation.id, id))
      .returning();

    return deleted || null;
  }

  /**
   * Inserts a message record into a conversation.
   *
   * @param input - Message payload containing conversationId, role, content, citations.
   * @returns Inserted message record.
   */
  static async addMessage(input: RepositoryAddMessageInput) {
    return db.transaction(async (tx) => {
      const insertion = tx.insert(message).values({
        id: input.id,
        conversationId: input.conversationId,
        role: input.role,
        content: input.content,
        citations: input.citations || null,
      });
      const [newMsg] = await (input.id
        ? insertion.onConflictDoNothing({ target: message.id }).returning()
        : insertion.returning());

      if (!newMsg) {
        const [existing] = await tx.select().from(message).where(and(
          eq(message.id, input.id!),
          eq(message.conversationId, input.conversationId),
          eq(message.role, input.role),
        ));
        if (!existing) throw new Error("Message ID does not belong to this conversation");
        return { ...existing, messageCount: 0 };
      }

      const [updatedConv] = await tx
        .update(conversation)
        .set({
          updatedAt: new Date(),
          summaryMessageCount: sql`${conversation.summaryMessageCount} + 1`,
        })
        .where(eq(conversation.id, input.conversationId))
        .returning({ summaryMessageCount: conversation.summaryMessageCount });

      return { ...newMsg, messageCount: updatedConv?.summaryMessageCount ?? 0 };
    });
  }

  static async findMessage(conversationId: string, id: string, role: "USER" | "ASSISTANT") {
    const [result] = await db.select().from(message).where(and(
      eq(message.conversationId, conversationId),
      eq(message.id, id),
      eq(message.role, role),
    ));
    return result ?? null;
  }

  /**
   * Retrieves messages belonging to a conversation ordered by createdAt ascending.
   *
   * @param conversationId - Conversation unique identifier.
   * @param limit - Optional maximum number of recent messages to return.
   * @returns Array of message records.
   */
  static async findMessages(
    conversationId: string,
    limit?: number,
    beforeId?: string,
  ) {
    const query = db
      .select()
      .from(message)
      .where(and(
        eq(message.conversationId, conversationId),
        beforeId ? sql`(${message.createdAt}, ${message.id}) < (
          SELECT prior.created_at, prior.id FROM message AS prior
          WHERE prior.id = ${beforeId} AND prior.conversation_id = ${conversationId}
        )` : undefined,
      ))
      .orderBy(desc(message.createdAt), desc(message.id));

    if (limit) {
      const recentMessages = await query.limit(limit);
      return recentMessages.reverse();
    }

    const messages = await query;
    return messages.reverse();
  }
}
