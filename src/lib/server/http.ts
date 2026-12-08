import "server-only";

import { AppError, fieldErrors } from "@/lib/server/errors";
import { logError, logEvent } from "@/lib/server/log";

/** Turns any thrown value into a JSON response with a safe message. */
export function errorResponse(error: unknown, event: string): Response {
  if (error instanceof AppError) {
    return Response.json(
      {
        error: error.message,
        code: error.code,
        details: error.details ?? null,
      },
      { status: error.status },
    );
  }

  logError(event, error);

  return Response.json(
    { error: "Something went wrong. Try again.", code: "internal_error" },
    { status: 500 },
  );
}

/**
 * Rejects cross-site state-changing requests. Browsers send Origin on POST and
 * PUT; when it is absent (curl, server-to-server) a same-origin fetch hint is
 * accepted, and a missing hint is treated as non-browser traffic.
 */
export function isSameOriginRequest(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) {
    const site = request.headers.get("sec-fetch-site");
    return site === null || site === "same-origin" || site === "none";
  }

  try {
    // Behind a proxy the internal request URL can use a different hostname
    // (for example localhost while the browser uses 127.0.0.1). The Host the
    // browser actually sent is the correct comparison here.
    const hostHeader =
      request.headers.get("x-forwarded-host") ?? request.headers.get("host");
    const requestHost = hostHeader ?? new URL(request.url).host;
    return new URL(origin).host === requestHost;
  } catch {
    return false;
  }
}

export function assertSameOrigin(request: Request): void {
  if (!isSameOriginRequest(request)) {
    throw new AppError(403, "Requests must come from the site.", "forbidden");
  }
}

/** Shared body parsing so every route rejects malformed JSON the same way. */
export async function readJson(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    throw new AppError(400, "Send a valid JSON body.", "invalid_json");
  }
}

export { fieldErrors, logEvent };
