import "server-only";
import { neon } from "@neondatabase/serverless";

import { getServerEnv } from "@/config/env.server";

type NeonSql = ReturnType<typeof neon>;

let client: NeonSql | null = null;

/**
 * Lazily creates the Neon Postgres client. The HTTP driver works in Node and
 * edge runtimes; import this module only from server code.
 */
export function getSql(): NeonSql {
  if (!client) {
    client = neon(getServerEnv().DATABASE_URL);
  }

  return client;
}

/** Cheap round-trip used by health checks and setup verification. */
export async function checkDatabaseConnection(): Promise<boolean> {
  const rows = (await getSql()`select 1 as ok`) as Array<{ ok: number }>;
  return rows[0]?.ok === 1;
}
