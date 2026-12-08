import "server-only";
import { z } from "zod";

/**
 * Server-only environment variables.
 *
 * The `server-only` import turns any accidental client import into a build
 * error. Values are validated lazily so the landing page keeps building
 * before storage or database credentials are configured.
 */
const serverEnvSchema = z.object({
  DATABASE_URL: z.string().trim().min(1),
  AWS_ENDPOINT_URL_S3: z.string().trim().optional(),
  AWS_ACCESS_KEY_ID: z.string().trim().optional(),
  AWS_SECRET_ACCESS_KEY: z.string().trim().optional(),
  AWS_REGION: z.string().trim().optional(),
  S3_BUCKET: z.string().trim().min(1).default("assets"),
  ADMIN_EMAILS: z.string().trim().optional(),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

let cached: ServerEnv | null = null;

function parseServerEnv() {
  return serverEnvSchema.safeParse({
    DATABASE_URL: process.env.DATABASE_URL,
    AWS_ENDPOINT_URL_S3: process.env.AWS_ENDPOINT_URL_S3,
    AWS_ACCESS_KEY_ID: process.env.AWS_ACCESS_KEY_ID,
    AWS_SECRET_ACCESS_KEY: process.env.AWS_SECRET_ACCESS_KEY,
    AWS_REGION: process.env.AWS_REGION,
    S3_BUCKET: process.env.S3_BUCKET,
    ADMIN_EMAILS: process.env.ADMIN_EMAILS,
  });
}

export function isServerEnvConfigured(): boolean {
  return parseServerEnv().success;
}

export function getServerEnv(): ServerEnv {
  if (cached) return cached;

  const parsed = parseServerEnv();

  if (!parsed.success) {
    const keys = [
      ...new Set(
        parsed.error.issues.map((issue) => issue.path.join(".") || "(root)"),
      ),
    ];

    throw new Error(
      `Missing or invalid server environment variables: ${keys.join(", ")}. Add them to .env.local (see .env.example).`,
    );
  }

  cached = parsed.data;
  return cached;
}
