import "server-only";

type Level = "info" | "warn" | "error";

/**
 * Structured JSON logging so deployment logs stay searchable. Never pass
 * secrets, tokens or full request bodies in the metadata.
 */
export function logEvent(
  level: Level,
  event: string,
  meta: Record<string, string | number | boolean | null> = {},
): void {
  const line = JSON.stringify({
    level,
    event,
    time: new Date().toISOString(),
    ...meta,
  });

  if (level === "error") console.error(line);
  else if (level === "warn") console.warn(line);
  else console.info(line);
}

export function logError(event: string, error: unknown): void {
  logEvent("error", event, {
    message: error instanceof Error ? error.message : "Unknown error",
    name: error instanceof Error ? error.name : "Unknown",
  });
}
