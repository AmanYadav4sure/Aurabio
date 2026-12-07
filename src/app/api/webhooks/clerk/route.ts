import { verifyWebhook } from "@clerk/nextjs/webhooks";
import type { NextRequest } from "next/server";

import {
  syncUserCreated,
  syncUserDeleted,
  syncUserUpdated,
} from "@/lib/identity";

export async function POST(request: NextRequest) {
  let event: Awaited<ReturnType<typeof verifyWebhook>>;

  try {
    event = await verifyWebhook(request);
  } catch {
    // Bad signature, missing secret or malformed body.
    return new Response("Webhook verification failed", { status: 400 });
  }

  try {
    switch (event.type) {
      case "user.created":
        await syncUserCreated(event.data.id, event.data);
        break;
      case "user.updated":
        await syncUserUpdated(event.data.id, event.data);
        break;
      case "user.deleted":
        if (event.data.id) await syncUserDeleted(event.data.id);
        break;
      default:
        break;
    }
  } catch (error) {
    console.error(
      `[clerk-webhook] ${event.type} failed:`,
      error instanceof Error ? error.message : "unknown error",
    );
    // A non-2xx reply lets Clerk retry; every handler is idempotent.
    return new Response("Webhook handler failed", { status: 500 });
  }

  return Response.json({ ok: true });
}
