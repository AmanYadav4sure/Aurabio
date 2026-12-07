import "server-only";

import { auth } from "@clerk/nextjs/server";

import { AppError } from "@/lib/server/errors";

/**
 * The server-side authentication helper. Every protected query and mutation
 * starts here; the Clerk session is the only source of a user ID.
 */
export async function requireUserId(): Promise<string> {
  const { userId } = await auth();

  if (!userId) {
    throw new AppError(401, "Sign in to continue.", "unauthenticated");
  }

  return userId;
}
