import { ApiError } from "@/server/utils/api-error";
import { ConversationRepository } from "./conversation.repository";
import {
  CreateConversationInput,
  AddMessageInput,
  StreamChatInput,
} from "./conversation.types";
import { getWorkspaceById } from "../workspace/workspace.service";
import { generateText } from "ai";
import { openai } from "@ai-sdk/openai";
import {
  CHAT_MODELS,
  CHAT_MODEL,
  CONVERSATION_SUMMARY_INTERVAL,
} from "@/lib/constants";
import { getLastUserMessageText, buildConversationTitle } from "./conversation.utils";
import { createResearchChatResponse } from "../chat/research-chat";
import { RESEARCH_RESUME_MS } from "../chat/research-checkpoint";
import { addMemoriesFromMessages } from "@/lib/ai/mem0";
import { inngest } from "@/inngest/client";
import { INNGEST_EVENTS } from "@/inngest/events";
import { logger } from "@/lib/logger";

const log = logger.child({ module: "ConversationService" });

/**
 * Service class encapsulating business logic and rules for Conversation management.
 */
export class ConversationService {
  /**
   * Retrieves all conversations belonging to a specific workspace.
   *
   * @param workspaceId - Workspace unique identifier.
   * @param userId - ID of the requesting user.
   * @returns List of conversation records.
   */
  static async getWorkspaceConversations(workspaceId: string, userId: string) {
    // Verify workspace ownership
    await getWorkspaceById(workspaceId, userId);

    return await ConversationRepository.findByWorkspaceId(workspaceId);
  }

  /**
   * Retrieves a single conversation by ID after checking user access to its workspace.
   *
   * @param id - Conversation unique identifier.
   * @param userId - ID of the user requesting access.
   * @returns Conversation record.
   * @throws {ApiError} 404 Not Found if conversation does not exist or user lacks access.
   */
  static async getConversationById(id: string, userId: string) {
    const conversation = await ConversationRepository.findById(id);
    if (!conversation) {
      throw ApiError.notFound("Conversation not found");
    }

    // Verify workspace ownership
    await getWorkspaceById(conversation.workspaceId, userId);

    return conversation;
  }

  /**
   * Creates a new conversation in a workspace.
   *
   * @param userId - ID of the creator.
   * @param input - Validated creation payload.
   * @returns Newly created conversation record.
   */
  static async createConversation(
    userId: string,
    input: CreateConversationInput,
  ) {
    // Verify workspace ownership
    await getWorkspaceById(input.workspaceId, userId);

    return await ConversationRepository.create(input);
  }

  /**
   * Deletes a conversation after verifying user access.
   *
   * @param id - Conversation unique identifier.
   * @param userId - ID of the user requesting deletion.
   * @returns Deleted conversation record.
   */
  static async deleteConversation(id: string, userId: string) {
    // Verify existence & ownership
    await ConversationService.getConversationById(id, userId);

    return await ConversationRepository.delete(id);
  }

  /**
   * Adds a message to a conversation after verifying user access.
   *
   * @param conversationId - Conversation unique identifier.
   * @param userId - ID of the user adding the message.
   * @param input - Validated message payload.
   * @returns Inserted message record.
   */
  static async addMessage(
    conversationId: string,
    userId: string,
    input: AddMessageInput,
  ) {
    // Verify existence & ownership
    await ConversationService.getConversationById(conversationId, userId);

    const result = await ConversationService._insertMessage(
      conversationId,
      input,
    );
    const { messageCount: _, ...message } = result;
    return message;
  }

  /**
   * Internal helper to insert a message without redundant workspace checks.
   */
  private static async _insertMessage(
    conversationId: string,
    input: AddMessageInput,
  ) {
    return await ConversationRepository.addMessage({
      conversationId,
      role: input.role,
      content: input.content,
      citations: input.citations,
    });
  }

  /**
   * Retrieves messages for a conversation after verifying user access.
   *
   * @param conversationId - Conversation unique identifier.
   * @param userId - ID of the user requesting messages.
   * @param limit - Optional limit on the number of returned messages.
   * @returns Array of message records.
   */
  static async getConversationMessages(
    conversationId: string,
    userId: string,
    limit?: number,
  ) {
    // Verify existence & ownership
    await ConversationService.getConversationById(conversationId, userId);

    return await ConversationRepository.findMessages(conversationId, limit);
  }

  static async streamWorkspaceChat(
    workspaceId: string,
    userId: string,
    input: StreamChatInput,
    signal: AbortSignal,
    events: boolean,
  ) {
    const workspace = await getWorkspaceById(workspaceId, userId);
    signal.throwIfAborted();
    const userText = getLastUserMessageText(input.messages);
    const resume = Boolean(input.resumeRunId);

    if (!resume && (!userText || userText.length > 8000)) {
      throw ApiError.badRequest("Enter a message between 1 and 8000 characters");
    }
    if (resume && !input.conversationId) {
      throw ApiError.badRequest("A conversation is required to continue a reply");
    }

    const conversation = input.conversationId
      ? await ConversationRepository.findById(input.conversationId, workspaceId)
      : await ConversationRepository.create({
          workspaceId,
          title: buildConversationTitle(userText!),
        });
    if (!conversation) throw ApiError.notFound("Conversation not found");

    const turn = input.resumeRunId
      ? await ConversationRepository.findMessage(conversation.id, input.resumeRunId, "USER")
      : await ConversationService._insertMessage(conversation.id, {
          role: "USER",
          content: userText!,
        });
    if (!turn || (resume && Date.now() - turn.createdAt.getTime() > RESEARCH_RESUME_MS)) {
      throw ApiError.notFound("This reply is no longer available to continue");
    }
    if (turn.content.length > 8000) {
      throw ApiError.badRequest("The original message exceeds the current 8000 character limit");
    }

    const requestedModel = input.model ?? workspace.defaultModel;
    const model = CHAT_MODELS.find((item) => item === requestedModel) ?? CHAT_MODEL;
    return createResearchChatResponse({
      workspaceId,
      userId,
      conversationId: conversation.id,
      summary: conversation.summary,
      model,
      webSearch: input.webSearch === true,
      resume,
      signal,
      events,
      turn,
      async persist(text, citations) {
        const added = await ConversationRepository.addMessage({
          id: `reply-${turn.id}`,
          conversationId: conversation.id,
          role: "ASSISTANT",
          content: text,
          citations: citations.length ? citations : undefined,
        });
        if (conversation.title === "New Chat" || conversation.title === "New chat") {
          await ConversationRepository.update(conversation.id, {
            title: buildConversationTitle(turn.content),
          });
        }
        if (added.messageCount >= CONVERSATION_SUMMARY_INTERVAL) {
          try {
            await inngest.send({
              name: INNGEST_EVENTS.CONVERSATION_SUMMARIZE,
              data: { conversationId: conversation.id, userId },
            });
          } catch (error) {
            log.warn({ errorName: error instanceof Error ? error.name : "UnknownError", conversationId: conversation.id }, "Failed to enqueue conversation summary");
          }
        }
      },
    });
  }

  /**
   * Summarizes the conversation history and persists the rolling summary.
   * Designed to be called by a background worker (e.g. Inngest).
   *
   * @param conversationId - Conversation to summarize
   * @param userId - ID of the user (for verification)
   */
  static async summarizeConversation(conversationId: string, userId: string) {
    const conversation = await ConversationService.getConversationById(
      conversationId,
      userId,
    );

    // Use the workspace's default model or fallback
    const workspace = await getWorkspaceById(
      conversation.workspaceId,
      userId,
    );
    const requestedModel = workspace.defaultModel;
    const chatModel =
      CHAT_MODELS.find((model) => model === requestedModel) ?? CHAT_MODEL;

    const messages = await ConversationRepository.findMessages(conversationId);
    if (messages.length === 0) return;

    const transcript = messages
      .map((message) => `${message.role}: ${message.content}`)
      .join("\n\n");
    const previousSummary = conversation.summary?.trim();

    const { text: summary } = await generateText({
      model: openai(chatModel),
      system: [
        "You summarize chat conversations for a learning assistant.",
        "Produce a concise rolling summary covering topics discussed, questions asked,",
        "key insights, and unresolved threads.",
        "Write in third person about the user. Keep it under 250 words.",
      ].join("\n"),
      prompt: [
        previousSummary ? `Previous summary:\n${previousSummary}\n` : null,
        "Full conversation transcript:",
        transcript,
        "",
        "Write an updated summary that incorporates new messages.",
      ]
        .filter(Boolean)
        .join("\n"),
    });

    const updated = await ConversationRepository.updateSummary(
      conversation.id,
      summary.trim(),
    );

    const recentMessages = messages.slice(-16).map((message) => ({
      role: message.role.toLowerCase() as "user" | "assistant",
      content: message.content,
    }));

    await addMemoriesFromMessages(userId, recentMessages, {
      source: "learned",
      workspaceId: conversation.workspaceId,
      conversationId,
    });

    return updated;
  }
}
