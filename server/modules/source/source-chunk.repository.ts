import { db } from "@/server/db";
import { source, sourceChunk } from "@/server/db/schema";
import { and, desc, eq, inArray, sql } from "drizzle-orm";

export const INDEX_BATCH_SIZE = 50;

export class SourceChunkRepository {
  // No new index or extension is required. Bound work on large workspaces.
  static async keywords(workspaceId: string, query: string, ids?: string[]) {
    const vector = sql`to_tsvector('english', ${sourceChunk.content})`;
    const terms = sql`websearch_to_tsquery('english', ${query})`;
    const rank = sql<number>`ts_rank_cd(${vector}, ${terms})`;
    return db.transaction(async (tx) => {
      await tx.execute(sql`SET LOCAL statement_timeout = '1200ms'`);
      return tx
        .select({
          id: sourceChunk.id,
          score: rank,
          workspaceId: source.workspaceId,
          sourceId: source.id,
          sourceTitle: source.title,
          sourceType: source.type,
          chunkIndex: sourceChunk.index,
          text: sourceChunk.content,
          page: sql<number | null>`(${sourceChunk.metadata}->>'page')::int`,
        })
        .from(sourceChunk)
        .innerJoin(source, eq(source.id, sourceChunk.sourceId))
        .where(
          and(
            eq(source.workspaceId, workspaceId),
            eq(source.status, "READY"),
            ids ? inArray(source.id, ids) : undefined,
            sql`${vector} @@ ${terms}`,
          ),
        )
        .orderBy(desc(rank), sourceChunk.id)
        .limit(12);
    });
  }

  static async replace(
    sourceId: string,
    chunks: {
      index: number;
      content: string;
      metadata?: Record<string, unknown>;
    }[],
  ) {
    await db.transaction(async (tx) => {
      await tx.delete(sourceChunk).where(eq(sourceChunk.sourceId, sourceId));
      for (let i = 0; i < chunks.length; i += 500) {
        await tx.insert(sourceChunk).values(
          chunks.slice(i, i + 500).map((chunk) => ({
            ...chunk,
            sourceId,
            tokenCount: Math.ceil(chunk.content.length / 4),
          })),
        );
      }
    });
  }

  static batch(sourceId: string, offset: number) {
    return db
      .select()
      .from(sourceChunk)
      .where(eq(sourceChunk.sourceId, sourceId))
      .orderBy(sourceChunk.index)
      .limit(INDEX_BATCH_SIZE)
      .offset(offset);
  }

  /**
   * Deletes all chunks associated with a specific source ID.
   *
   * @param sourceId - Parent source unique identifier.
   * @returns Deleted source chunk records.
   */
  static async deleteBySourceId(sourceId: string) {
    return await db
      .delete(sourceChunk)
      .where(eq(sourceChunk.sourceId, sourceId))
      .returning();
  }

  /**
   * Deletes all chunks associated with an array of source IDs in a single query.
   *
   * @param sourceIds - Array of parent source unique identifiers.
   * @returns Deleted source chunk records.
   */
  static async deleteBySourceIds(sourceIds: string[]) {
    if (sourceIds.length === 0) return [];

    return await db
      .delete(sourceChunk)
      .where(inArray(sourceChunk.sourceId, sourceIds))
      .returning();
  }
}
