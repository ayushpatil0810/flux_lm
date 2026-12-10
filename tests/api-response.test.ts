import { afterEach, describe, expect, it } from "bun:test";
import { z } from "zod";
import { ApiError } from "@/server/utils/api-error";
import { ApiResponse } from "@/server/utils/api-response";
import {
  parseJsonBody,
  parseQuery,
  parseValidatedBody,
} from "@/server/utils/request";

describe("ApiResponse.error", () => {
  const originalNodeEnv = process.env.NODE_ENV;

  afterEach(() => {
    (process.env as Record<string, string | undefined>).NODE_ENV =
      originalNodeEnv;
  });

  it("passes through ApiError status, message, and details even in production", async () => {
    (process.env as Record<string, string | undefined>).NODE_ENV = "production";

    const res = ApiResponse.error(
      ApiError.badRequest("Validation failed", { title: ["Required"] }),
    );
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({
      success: false,
      error: "Validation failed",
      details: { title: ["Required"] },
    });
  });

  it("redacts unexpected error messages in production", async () => {
    (process.env as Record<string, string | undefined>).NODE_ENV = "production";

    const res = ApiResponse.error(new Error("pg: connection string leaked"));
    expect(res.status).toBe(500);
    expect(await res.json()).toEqual({
      success: false,
      error: "Internal server error",
    });
  });

  it("includes error.message in non-production environments", async () => {
    (process.env as Record<string, string | undefined>).NODE_ENV = "test";

    const res = ApiResponse.error(new Error("detailed dev error"));
    expect(res.status).toBe(500);
    expect(await res.json()).toEqual({
      success: false,
      error: "detailed dev error",
    });
  });
});

describe("request parsing helpers", () => {
  it("throws 400 ApiError on malformed JSON in parseJsonBody", async () => {
    const req = new Request("http://localhost/api/test", {
      method: "POST",
      body: "{ invalid json",
      headers: { "Content-Type": "application/json" },
    });

    await expect(parseJsonBody(req)).rejects.toMatchObject({
      statusCode: 400,
      message: "Invalid JSON payload",
    });
  });

  it("throws 400 ApiError with field details on schema mismatch", async () => {
    const req = new Request("http://localhost/api/test", {
      method: "POST",
      body: JSON.stringify({ title: "" }),
      headers: { "Content-Type": "application/json" },
    });
    const schema = z.object({ title: z.string().min(1, "Title required") });

    await expect(parseValidatedBody(req, schema)).rejects.toMatchObject({
      statusCode: 400,
      message: "Validation failed",
      errors: { title: ["Title required"] },
    });
  });

  it("parses and validates URLSearchParams in parseQuery", () => {
    const schema = z.object({
      workspaceId: z.string().min(1),
      limit: z.coerce.number().int().min(1).default(50),
    });

    const parsed = parseQuery(
      new URLSearchParams("workspaceId=ws-1&limit=10"),
      schema,
    );
    expect(parsed).toEqual({ workspaceId: "ws-1", limit: 10 });

    expect(() => parseQuery(new URLSearchParams("limit=10"), schema)).toThrow(
      ApiError,
    );
  });
});
