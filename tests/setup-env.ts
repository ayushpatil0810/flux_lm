import { mock } from "bun:test";

export function mockEnv() {
  mock.module("server-only", () => ({}));
  mock.module("@/lib/env", () => ({
    env: {
      NODE_ENV: "test",
      DATABASE_URL: "postgres://localhost:5432/flux_test",
      BETTER_AUTH_SECRET: "test-secret-must-be-at-least-32-chars-long",
      BETTER_AUTH_URL: "http://localhost:3000",
      MEM0_API_KEY: "test-mem0-key",
      OPENAI_API_KEY: "test-openai-key",
      PINECONE_API_KEY: "test-pinecone-key",
      PINECONE_INDEX: "flux-test",
      R2_BUCKET_NAME: "test-bucket",
      UPSTASH_REDIS_REST_URL: undefined,
      UPSTASH_REDIS_REST_TOKEN: undefined,
    },
  }));
}
