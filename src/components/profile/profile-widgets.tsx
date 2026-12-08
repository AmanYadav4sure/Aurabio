"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Small interactive widgets used by the shared profile renderer. Every one of
 * them degrades to static text on the server: the clock renders a dash until
 * mounted, GitHub cards show a loading line, and the cursor glow never attaches
 * when the visitor prefers reduced motion or has no pointer.
 */

function formatClock(date: Date): string {
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function formatDate(date: Date): string {
  return date.toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

export function LiveClock({ mode }: { mode: "clock" | "date" }) {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    const tick = () => setNow(new Date());
    const first = window.setTimeout(tick, 0);
    const interval = window.setInterval(
      tick,
      mode === "clock" ? 15_000 : 60_000,
    );
    return () => {
      window.clearTimeout(first);
      window.clearInterval(interval);
    };
  }, [mode]);

  if (!now) return <span aria-hidden="true">--:--</span>;

  return (
    <time
      dateTime={now.toISOString()}
      suppressHydrationWarning
      className="font-mono text-sm tabular-nums"
    >
      {mode === "clock" ? formatClock(now) : formatDate(now)}
    </time>
  );
}

type GithubRepo = {
  name: string;
  url: string;
  description: string | null;
  stars: number;
  forks: number;
  language: string | null;
};

export function GithubRepos({
  username,
  limit = 3,
}: {
  username: string;
  limit?: number;
}) {
  const [state, setState] = useState<
    | { status: "loading" }
    | { status: "ready"; repos: GithubRepo[] }
    | { status: "error"; message: string }
  >({ status: "loading" });

  useEffect(() => {
    if (!username) return;
    const controller = new AbortController();

    fetch(`/api/github/repos?username=${encodeURIComponent(username)}`, {
      signal: controller.signal,
    })
      .then(async (response) => {
        const payload = (await response.json().catch(() => null)) as
          | { repos?: GithubRepo[]; error?: string }
          | null;
        if (!response.ok || !payload?.repos) {
          throw new Error(payload?.error ?? "GitHub is unavailable right now.");
        }
        setState({ status: "ready", repos: payload.repos.slice(0, limit) });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setState({
          status: "error",
          message:
            error instanceof Error ? error.message : "GitHub is unavailable.",
        });
      });

    return () => controller.abort();
  }, [username, limit]);

  if (!username) {
    return <p className="text-xs opacity-60">Add a GitHub username to show repositories.</p>;
  }

  if (state.status === "loading") {
    return <p className="text-xs opacity-60">Loading repositories…</p>;
  }

  if (state.status === "error") {
    return <p className="text-xs opacity-60">{state.message}</p>;
  }

  if (state.status !== "ready") {
    return <p className="text-xs opacity-60">Loading repositories…</p>;
  }

  if (state.repos.length === 0) {
    return <p className="text-xs opacity-60">No public repositories found.</p>;
  }

  return (
    <ul className="flex flex-col gap-1.5">
      {state.repos.map((repo) => (
        <li key={repo.name}>
          <a
            href={repo.url}
            target="_blank"
            rel="noreferrer noopener"
            className="block rounded-lg px-1.5 py-1 transition-colors hover:bg-white/5"
          >
            <span className="block truncate font-mono text-xs font-medium">
              {repo.name}
            </span>
            {repo.description ? (
              <span className="mt-0.5 block truncate text-[11px] opacity-60">
                {repo.description}
              </span>
            ) : null}
            <span className="mt-1 flex gap-3 font-mono text-[10px] opacity-50">
              <span>★ {repo.stars}</span>
              <span>⑂ {repo.forks}</span>
              {repo.language ? <span>{repo.language}</span> : null}
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}

/** A soft accent light that follows the pointer, pointer-fine devices only. */
export function CursorGlow({ accent }: { accent: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window.matchMedia !== "function") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    let frame = 0;
    const element = ref.current;

    const onMove = (event: PointerEvent) => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        if (!element) return;
        const rect = element.getBoundingClientRect();
        element.style.background = `radial-gradient(220px circle at ${
          event.clientX - rect.left
        }px ${event.clientY - rect.top}px, ${accent}20, transparent 70%)`;
        element.style.opacity = "1";
      });
    };

    const onLeave = () => {
      if (element) element.style.opacity = "0";
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);

    return () => {
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [accent]);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-10 opacity-0 transition-opacity duration-500"
    />
  );
}
