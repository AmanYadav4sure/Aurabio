import { z } from "zod";

/**
 * Runtime validation for public environment variables.
 *
 * Next.js only inlines variables prefixed with `NEXT_PUBLIC_`. Never add
 * secrets to this schema — server-only values belong in a separate module
 * that imports `server-only`.
 */
const envSchema = z.object({
  NEXT_PUBLIC_APP_URL: z
    .url({ protocol: /^https?$/ })
    .default("http://localhost:3000"),
  NEXT_PUBLIC_PROFILE_DOMAIN: z
    .string()
    .trim()
    .min(1)
    .max(253)
    .default("aurabio.app"),
});

const parsed = envSchema.safeParse({
  NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
  NEXT_PUBLIC_PROFILE_DOMAIN: process.env.NEXT_PUBLIC_PROFILE_DOMAIN,
});

if (!parsed.success) {
  const details = parsed.error.issues
    .map((issue) => `  - ${issue.path.join(".") || "(root)"}: ${issue.message}`)
    .join("\n");

  throw new Error(
    `Invalid environment variables. Check your .env.local file against .env.example:\n${details}`,
  );
}

export const env = parsed.data;
