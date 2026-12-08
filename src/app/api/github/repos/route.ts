import { NextResponse } from "next/server";

import { consumeRateLimit } from "@/lib/server/rate-limit";
import { fetchGithubRepos } from "@/lib/services/github-service";

/**
 * Public repository feed for the GitHub widget. Only public data is returned,
 * the GitHub token stays on the server, and responses are cached briefly so a
 * popular profile cannot burn through the API rate limit.
 */
export async function GET(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for") ?? "local";
  const client = forwarded.split(",")[0]?.trim() || "local";
  const limit = consumeRateLimit(`github-feed:${client}`, 30, 60_000);

  if (!limit.ok) {
    return NextResponse.json(
      { error: "Too many requests. Try again shortly." },
      {
        status: 429,
        headers: { "retry-after": String(limit.retryAfter), "cache-control": "no-store" },
      },
    );
  }

  const username = new URL(request.url).searchParams.get("username") ?? "";
  const result = await fetchGithubRepos(username);

  if (!result.ok) {
    return NextResponse.json(
      { error: result.error },
      {
        status: result.status,
        headers: { "cache-control": "no-store" },
      },
    );
  }

  return NextResponse.json(
    { repos: result.repos },
    {
      headers: {
        "cache-control": "public, max-age=300, s-maxage=600, stale-while-revalidate=600",
      },
    },
  );
}
