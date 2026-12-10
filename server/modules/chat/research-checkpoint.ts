import { PostgresSaver } from "@langchain/langgraph-checkpoint-postgres";
import type { Pool } from "pg";

export const RESEARCH_RESUME_MS = 24 * 60 * 60 * 1000;
export const CHECKPOINT_SCHEMA = "flux_research";
export const CHECKPOINT_TABLES = [
  "checkpoints",
  "checkpoint_blobs",
  "checkpoint_writes",
] as const;

export function researchCheckpointer(pool: Pool) {
  return new PostgresSaver(pool, undefined, { schema: CHECKPOINT_SCHEMA });
}
