export const CHAT_PROGRESS = {
  planning: "Planning research…",
  workspace: "Searching workspace sources…",
  web: "Searching the web…",
  sources: "Searching workspace sources and the web…",
  evaluating: "Checking the evidence…",
  refining: "Following up on gaps…",
  writing: "Writing…",
} as const;

export type ChatProgress = keyof typeof CHAT_PROGRESS;

export type ChatEvent =
  | { type: "progress"; stage: ChatProgress }
  | { type: "text"; text: string }
  | { type: "done" }
  | { type: "error"; message: string };

export const CHAT_STREAM_TYPE = "application/x-ndjson";
