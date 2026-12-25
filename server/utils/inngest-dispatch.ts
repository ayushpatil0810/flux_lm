import { inngest } from "@/inngest/client";
import { logger } from "@/lib/logger";

const log = logger.child({ module: "InngestDispatch" });

interface DispatchInngestWithFallbackOptions {
  eventName: string;
  data: Record<string, unknown>;
  context: Record<string, unknown>;
  fallback: () => Promise<unknown>;
  onFallbackError?: (error: unknown) => Promise<unknown>;
}

/**
 * Dispatches an Inngest event and falls back to local async execution if Inngest is unreachable.
 */
export async function dispatchInngestWithFallback({
  eventName,
  data,
  context,
  fallback,
  onFallbackError,
}: DispatchInngestWithFallbackOptions) {
  log.info(context, `Dispatching Inngest event '${eventName}'`);

  try {
    await inngest.send({
      name: eventName,
      data,
    });
  } catch (inngestError) {
    log.warn(
      { err: inngestError, ...context },
      "Failed to send Inngest event, falling back to local async processing",
    );

    await fallback().catch(async (err) => {
      log.error(
        { err, ...context },
        "Processing pipeline failed in local fallback",
      );

      if (onFallbackError) {
        try {
          await onFallbackError(err);
        } catch (markErr) {
          log.error(
            { err: markErr, ...context },
            "Failed to handle local fallback error",
          );
        }
      }
    });
  }
}
