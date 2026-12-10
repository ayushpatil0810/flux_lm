import { type ZodType } from "zod";
import { ApiError } from "./api-error";
import { getZodFieldErrors } from "./zod-error";

/**
 * Parses a JSON request body and converts malformed JSON SyntaxErrors into a 400 ApiError.
 */
export async function parseJsonBody<T = unknown>(req: Request): Promise<T> {
  try {
    return (await req.json()) as T;
  } catch (error) {
    if (error instanceof SyntaxError) {
      throw ApiError.badRequest("Invalid JSON payload");
    }
    throw error;
  }
}

/**
 * Parses and validates a JSON request body against a Zod schema.
 */
export async function parseValidatedBody<T>(
  req: Request,
  schema: ZodType<T>,
): Promise<T> {
  const body = await parseJsonBody(req);
  const validation = schema.safeParse(body);
  if (!validation.success) {
    throw ApiError.badRequest(
      "Validation failed",
      getZodFieldErrors(validation.error),
    );
  }
  return validation.data;
}

/**
 * Parses and validates URL query parameters against a Zod schema.
 */
export function parseQuery<T>(
  searchParams: URLSearchParams,
  schema: ZodType<T>,
): T {
  const raw: Record<string, string> = {};
  for (const [key, value] of searchParams.entries()) {
    if (value !== "") {
      raw[key] = value;
    }
  }

  const validation = schema.safeParse(raw);
  if (!validation.success) {
    throw ApiError.badRequest(
      "Validation failed",
      getZodFieldErrors(validation.error),
    );
  }
  return validation.data;
}
