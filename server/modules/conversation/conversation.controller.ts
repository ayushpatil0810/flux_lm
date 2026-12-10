import { NextRequest } from "next/server";
import { ApiResponse } from "@/server/utils/api-response";
import { asyncHandler } from "@/server/utils/async-handler";
import { getAuthenticatedUser } from "@/server/utils/auth-utils";
import { parseQuery, parseValidatedBody } from "@/server/utils/request";
import { ConversationService } from "./conversation.service";
import {
  addMessageSchema,
  createConversationSchema,
  listConversationsQuerySchema,
  listMessagesQuerySchema,
} from "./conversation.validator";

/**
 * Handles GET /api/conversations?workspaceId=...
 * Fetches all conversations for a specific workspace.
 */
export const listConversations = asyncHandler(async (req: NextRequest) => {
  const user = await getAuthenticatedUser(req);
  const { searchParams } = new URL(req.url);
  const { workspaceId } = parseQuery(searchParams, listConversationsQuerySchema);

  const conversations = await ConversationService.getWorkspaceConversations(
    workspaceId,
    user.id,
  );
  return ApiResponse.success(conversations);
});

/**
 * Handles GET /api/conversations/[id]
 * Fetches a single conversation by ID.
 */
export const getConversation = asyncHandler(
  async (
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> },
  ) => {
    const user = await getAuthenticatedUser(req);
    const { id } = await params;
    const conversation = await ConversationService.getConversationById(
      id,
      user.id,
    );
    return ApiResponse.success(conversation);
  },
);

/**
 * Handles POST /api/conversations
 * Creates a new conversation.
 */
export const createConversation = asyncHandler(async (req: NextRequest) => {
  const user = await getAuthenticatedUser(req);
  const input = await parseValidatedBody(req, createConversationSchema);

  const newConversation = await ConversationService.createConversation(
    user.id,
    input,
  );
  return ApiResponse.created(
    newConversation,
    "Conversation created successfully",
  );
});

/**
 * Handles DELETE /api/conversations/[id]
 * Deletes a conversation.
 */
export const deleteConversation = asyncHandler(
  async (
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> },
  ) => {
    const user = await getAuthenticatedUser(req);
    const { id } = await params;
    await ConversationService.deleteConversation(id, user.id);
    return ApiResponse.success(null, "Conversation deleted successfully");
  },
);

/**
 * Handles GET /api/conversations/[id]/messages?limit=...
 * Fetches messages for a single conversation.
 */
export const listMessages = asyncHandler(
  async (
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> },
  ) => {
    const user = await getAuthenticatedUser(req);
    const { id } = await params;
    const { searchParams } = new URL(req.url);
    const { limit } = parseQuery(searchParams, listMessagesQuerySchema);

    const messages = await ConversationService.getConversationMessages(
      id,
      user.id,
      limit,
    );
    return ApiResponse.success(messages);
  },
);

/**
 * Handles POST /api/conversations/[id]/messages
 * Adds a new message to a conversation.
 */
export const addMessage = asyncHandler(
  async (
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> },
  ) => {
    const user = await getAuthenticatedUser(req);
    const { id } = await params;
    const input = await parseValidatedBody(req, addMessageSchema);

    const newMessage = await ConversationService.addMessage(id, user.id, input);
    return ApiResponse.created(newMessage, "Message added successfully");
  },
);
