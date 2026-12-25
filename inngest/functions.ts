import { logger } from "@/lib/logger";
import { removeParts } from "@/server/modules/source/upload-parts";
import { INDEX_BATCH_SIZE } from "@/server/modules/source/source-chunk.repository";
import { SourceService } from "@/server/modules/source/source.service";
import { ConversationService } from "@/server/modules/conversation/conversation.service";
import { inngest } from "./client";
import { INNGEST_EVENTS } from "./events";

const log = logger.child({ module: "Inngest" });

/**
 * Step-by-step durable function for source ingestion: content extraction, chunking,
 * OpenAI vector embeddings generation, and Pinecone index storage.
 */
const processSourceFunction = inngest.createFunction(
  {
    id: "process-source",
    retries: 3,
    idempotency: "event.data.sourceId",
    onFailure: async ({ event, error }) => {
      await SourceService.markSourceFailed(event.data.event.data.sourceId, error);
    },
    triggers: [{ event: INNGEST_EVENTS.SOURCE_CREATED }],
  },
  async ({ event, step }) => {
    const { sourceId } = event.data as {
      sourceId: string;
      workspaceId?: string;
    };

    // Keep document text and embeddings out of durable step results.
    const source = await step.run("prepare", async () => {
      await SourceService.markSourceProcessing(sourceId);
      return SourceService.prepareChunks(sourceId);
    });
    for (let offset = 0; offset < source.count; offset += INDEX_BATCH_SIZE) {
      await step.run("index-" + offset, () => SourceService.indexBatch(source, offset));
    }
    await step.run("finish", () => SourceService.markReady(sourceId, source.count));
    return { sourceId, chunkCount: source.count };
  },
);

/**
 * Inngest function for asynchronous learning artifact generation (summaries, flashcards, mindmaps).
 */
const generateArtifactFunction = inngest.createFunction(
  {
    id: "generate-artifact",
    retries: 2,
    triggers: [{ event: INNGEST_EVENTS.ARTIFACT_GENERATE }],
  },
  async ({ event, step }) => {
    const { artifactId } = event.data as { artifactId: string };

    await step.run("generate", async () => {
      log.info({ artifactId }, "Processing learning artifact generation");
      const { LearningArtifactService } =
        await import("@/server/modules/learning-artifact/learning-artifact.service");
      await LearningArtifactService.processArtifactById(artifactId);
      return { artifactId };
    });

    return { artifactId, status: "READY" };
  },
);

/**
 * Inngest function for rolling conversation memory summarization.
 */
const summarizeConversationFunction = inngest.createFunction(
  {
    id: "summarize-conversation",
    retries: 2,
    triggers: [{ event: INNGEST_EVENTS.CONVERSATION_SUMMARIZE }],
  },
  async ({ event, step }) => {
    const { conversationId, userId } = event.data as {
      conversationId: string;
      userId: string;
    };

    await step.run("summarize", async () => {
      log.info({ conversationId, userId }, "Summarizing conversation memory");
      await ConversationService.summarizeConversation(conversationId, userId);
      return { conversationId };
    });

    return { conversationId, status: "SUMMARIZED" };
  },
);

// A delayed sweep also covers closed tabs and interrupted uploads.
const expireUpload = inngest.createFunction(
  { id: "expire-upload", triggers: [{ event: INNGEST_EVENTS.UPLOAD_STARTED }] },
  async ({ event, step }) => {
    await step.sleep("retention", "1h");
    await step.run("remove-parts", () => removeParts(event.data.prefix));
  },
);

/** Array of all Inngest functions registered with the serve endpoint. */
export const functions = [
  processSourceFunction,
  expireUpload,
  generateArtifactFunction,
  summarizeConversationFunction,
];
