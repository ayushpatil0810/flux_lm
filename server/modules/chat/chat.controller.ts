import { NextRequest } from "next/server";
import { asyncHandler } from "@/server/utils/async-handler";
import { getAuthenticatedUser } from "@/server/utils/auth-utils";
import { checkRateLimit } from "@/server/utils/rate-limiter";
import { parseValidatedBody } from "@/server/utils/request";
import { ConversationService } from "@/server/modules/conversation/conversation.service";
import { streamChatSchema } from "@/server/modules/conversation/conversation.validator";
import { CHAT_STREAM_TYPE } from "@/lib/api/chat-events";

/**
 * Handles POST /api/workspaces/[id]/chat
 * Streams a RAG-enhanced AI chat response.
 */
export const streamWorkspaceChat = asyncHandler(
  async (
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> },
  ) => {
    const user = await getAuthenticatedUser(req);
    await checkRateLimit(`chat:${user.id}`, {
      maxRequests: 15,
      windowMs: 60 * 1000,
    });
    const { id: workspaceId } = await params;
    const input = await parseValidatedBody(req, streamChatSchema);

    return await ConversationService.streamWorkspaceChat(
      workspaceId,
      user.id,
      input,
      req.signal,
      req.headers
        .get("accept")
        ?.split(",")
        .some((type) => type.trim() === CHAT_STREAM_TYPE) ?? false,
    );
  },
);
