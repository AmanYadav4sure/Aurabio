import "server-only";

import { siteConfig } from "@/config/site";

/**
 * Public GitHub data for the repository widget.
 *
 * The full OAuth connection described in prompt 24 needs a registered GitHub
 * OAuth app (client ID and secret), which this project does not have. Instead
 * the widget reads a username the owner types in and shows public repositories
 * only, with a server-side cache and an optional token for higher rate limits.
 * No private data and no access token ever reaches the browser.
 */

export type GithubRepo = {
  name: string;
  url: string;
  description: string | null;
  stars: number;
  forks: number;
  language: string | null;
};

export type GithubResult =
  | { ok: true; repos: GithubRepo[] }
  | { ok: false; error: string; status: number };

const GITHUB_USERNAME = /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i;
const REPO_LIMIT = 6;

function toRepo(entry: Record<string, unknown>): GithubRepo | null {
  const name = typeof entry.name === "string" ? entry.name : "";
  const url = typeof entry.html_url === "string" ? entry.html_url : "";
  if (!name || !url.startsWith("https://github.com/")) return null;

  return {
    name: name.slice(0, 100),
    url,
    description:
      typeof entry.description === "string" ? entry.description.slice(0, 160) : null,
    stars: typeof entry.stargazers_count === "number" ? entry.stargazers_count : 0,
    forks: typeof entry.forks_count === "number" ? entry.forks_count : 0,
    language: typeof entry.language === "string" ? entry.language : null,
  };
}

export async function fetchGithubRepos(
  rawUsername: string,
  limit = REPO_LIMIT,
): Promise<GithubResult> {
  const username = rawUsername.trim();
  if (!GITHUB_USERNAME.test(username)) {
    return { ok: false, error: "Enter a valid GitHub username.", status: 400 };
  }

  const token = process.env.GITHUB_TOKEN;

  try {
    const response = await fetch(
      `https://api.github.com/users/${encodeURIComponent(
        username,
      )}/repos?sort=updated&per_page=12`,
      {
        headers: {
          accept: "application/vnd.github+json",
          "user-agent": siteConfig.name,
          ...(token ? { authorization: `Bearer ${token}` } : {}),
        },
        next: { revalidate: 600 },
      },
    );

    if (response.status === 404) {
      return { ok: false, error: "That GitHub account was not found.", status: 404 };
    }
    if (response.status === 403 || response.status === 429) {
      return {
        ok: false,
        error: "GitHub's rate limit was reached. Try again in a few minutes.",
        status: 429,
      };
    }
    if (!response.ok) {
      return { ok: false, error: "GitHub is unavailable right now.", status: 502 };
    }

    const payload = (await response.json()) as unknown;
    if (!Array.isArray(payload)) {
      return { ok: false, error: "Unexpected response from GitHub.", status: 502 };
    }

    const repos = payload
      .filter(
        (entry): entry is Record<string, unknown> =>
          typeof entry === "object" && entry !== null && entry.fork !== true,
      )
      .map(toRepo)
      .filter((repo): repo is GithubRepo => repo !== null)
      .slice(0, Math.min(REPO_LIMIT, Math.max(1, limit)));

    return { ok: true, repos };
  } catch {
    return { ok: false, error: "GitHub is unavailable right now.", status: 502 };
  }
}
