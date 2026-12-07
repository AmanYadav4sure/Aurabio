import { errorResponse } from "@/lib/server/http";
import { getObject } from "@/lib/storage";

const SAFE_KEY = /^profiles\/[a-zA-Z0-9_-]+\/[a-z0-9-]+\.[a-z0-9]+$/;

/**
 * Uploads are stored with random keys under a per-user prefix. Serving them
 * through this proxy keeps the object storage credentials server-side.
 */
export async function GET(
  _request: Request,
  context: { params: Promise<{ key: string[] }> },
): Promise<Response> {
  try {
    const { key } = await context.params;
    const storageKey = key.join("/");

    if (!SAFE_KEY.test(storageKey)) {
      return new Response("Not found", { status: 404 });
    }

    const object = await getObject(storageKey);
    if (!object.Body) {
      return new Response("Not found", { status: 404 });
    }

    return new Response(object.Body.transformToWebStream() as ReadableStream, {
      headers: {
        "content-type": object.ContentType ?? "application/octet-stream",
        "cache-control": "public, max-age=31536000, immutable",
        "x-content-type-options": "nosniff",
      },
    });
  } catch (error) {
    return errorResponse(error, "media.read.failed");
  }
}
