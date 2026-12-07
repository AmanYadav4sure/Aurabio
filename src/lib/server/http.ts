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

/** Shared body parsing so every route rejects malformed JSON the same way. */
export async function readJson(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    throw new AppError(400, "Send a valid JSON body.", "invalid_json");
  }
}

export { fieldErrors, logEvent };
