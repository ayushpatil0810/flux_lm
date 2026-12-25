import { StateSchema } from "@langchain/langgraph";
import { z } from "zod";
import { CHAT_MODELS } from "@/lib/constants";

export const MAX_ROUNDS = 2;
export const MAX_QUERIES_PER_ROUND = 3;
export const MAX_EVIDENCE = 18;

export const taskSchema = z.object({
  kind: z.enum(["workspace", "web"]),
  query: z.string().trim().min(1).max(600),
  sourceIds: z.array(z.string()).max(6),
});

export const planSchema = z.object({
  route: z.enum(["direct", "workspace", "web", "research"]),
  objective: z.string().max(600),
  tasks: z.array(taskSchema).max(MAX_QUERIES_PER_ROUND),
});

const supportSchema = z.object({
  id: z.string(),
  quote: z.string().min(12).max(400),
});

export const assessmentSchema = z.object({
  findings: z
    .array(
      z.object({
        claim: z.string().max(500),
        support: z.array(supportSchema).max(3),
      }),
    )
    .max(10),
  conflicts: z
    .array(
      z.object({
        description: z.string().max(400),
        support: z.array(supportSchema).max(4),
      }),
    )
    .max(4),
  gaps: z.array(z.string().max(300)).max(5),
  followups: z.array(taskSchema).max(MAX_QUERIES_PER_ROUND),
});

const evidenceSchema = z.object({
  id: z.string(),
  kind: taskSchema.shape.kind,
  sourceId: z.string(),
  sourceTitle: z.string(),
  sourceType: z.string(),
  chunkId: z.string(),
  chunkIndex: z.number(),
  page: z.number().optional(),
  url: z.string().optional(),
  score: z.number().optional(),
  text: z.string(),
});

export type Task = z.infer<typeof taskSchema>;
export type Plan = z.infer<typeof planSchema>;
export type Assessment = z.infer<typeof assessmentSchema>;
export type Evidence = z.infer<typeof evidenceSchema>;
export type EvidenceResult = Omit<Evidence, "id">;

export const ResearchState = new StateSchema({
  question: z.string().min(1).max(8000),
  model: z.enum(CHAT_MODELS),
  webSearch: z.boolean(),
  sourceIds: z.array(z.string()).optional(),
  plan: planSchema.nullable().default(null),
  pending: z.array(taskSchema).default(() => []),
  attempted: z.array(z.string()).default(() => []),
  evidence: z.array(evidenceSchema).default(() => []),
  assessment: assessmentSchema.nullable().default(null),
  round: z.number().int().default(0),
  failures: z.array(taskSchema.shape.kind).default(() => []),
  answer: z
    .object({ text: z.string(), ids: z.array(z.string()) })
    .nullable()
    .default(null),
});

export type ResearchState = typeof ResearchState.State;
