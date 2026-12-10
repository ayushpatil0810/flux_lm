import { describe, expect, it } from "bun:test";
import { ApiError } from "@/server/utils/api-error";
import { mockEnv } from "./setup-env";

mockEnv();

const { checkRateLimit } = await import("@/server/utils/rate-limiter");

describe("rate-limiter (in-memory sliding window)", () => {
  it("allows requests within the limit, rejects over limit, and resets after windowMs", async () => {
    const key = `test-rate-${Date.now()}-${Math.random()}`;
    const config = { maxRequests: 2, windowMs: 50 };

    await expect(checkRateLimit(key, config)).resolves.toBeUndefined();
    await expect(checkRateLimit(key, config)).resolves.toBeUndefined();

    await expect(checkRateLimit(key, config)).rejects.toBeInstanceOf(ApiError);

    await new Promise((resolve) => setTimeout(resolve, 65));

    await expect(checkRateLimit(key, config)).resolves.toBeUndefined();
  });

  it("tracks limits independently per identifier", async () => {
    const suffix = `${Date.now()}-${Math.random()}`;
    const config = { maxRequests: 1, windowMs: 200 };

    await checkRateLimit(`user-a-${suffix}`, config);
    await expect(checkRateLimit(`user-a-${suffix}`, config)).rejects.toBeInstanceOf(
      ApiError,
    );
    await expect(
      checkRateLimit(`user-b-${suffix}`, config),
    ).resolves.toBeUndefined();
  });
});
