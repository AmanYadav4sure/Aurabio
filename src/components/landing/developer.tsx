"use client";

import { useState } from "react";
import { Check, Copy } from "@phosphor-icons/react/ssr";
import { toast } from "sonner";

import { Container } from "@/components/layout/container";
import { SectionHeading } from "@/components/landing/section-heading";
import { exampleProfiles } from "@/config/profiles";
import { profileHost } from "@/lib/urls";
import { cn } from "@/lib/utils";

const snippets = {
  request: `GET /v1/profiles/${exampleProfiles[0].handle}
Host: api.${profileHost}
Authorization: Bearer ab_live_••••••

200 OK · application/json`,
  response: `{
  "handle": "luna",
  "name": "Luna Reyes",
  "bio": "Making midnight music for daylight people.",
  "links": 12,
  "finish": "chrome",
  "track": "Midnight Protocol",
  "updated_at": "2026-11-28T20:12:00Z"
}`,
} as const;

const capabilities = [
  {
    title: "REST + JSON",
    detail: "Profiles, links and themes as predictable resources.",
  },
  {
    title: "Webhooks",
    detail: "Run a build when a profile or theme changes.",
  },
  {
    title: "Embeds",
    detail: "Drop a live profile card into another site.",
  },
  {
    title: "Scoped keys",
    detail: "Read-only access by default, with per-key limits.",
  },
] as const;

export function Developer() {
  const [tab, setTab] = useState<"request" | "response">("request");
  const [copied, setCopied] = useState(false);

  async function copySnippet() {
    try {
      await navigator.clipboard.writeText(snippets[tab]);
      setCopied(true);
      toast.success("Snippet copied");
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      toast.error("Could not copy the snippet");
    }
  }

  return (
    <section
      id="developers"
      aria-labelledby="developers-heading"
      className="relative isolate scroll-mt-20 overflow-hidden py-12 md:py-16"
    >
      <Container className="relative">
        <div id="developers-heading">
          <SectionHeading
            title="Profiles are data."
            description="Read a profile, sync links, or rebuild a page when a theme changes."
          />
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="rounded-2xl bg-surface-raised p-6 lg:col-span-5">
            <dl className="space-y-3">
              {capabilities.map((capability) => (
                <div
                  key={capability.title}
                  className="rounded-xl bg-background px-4 py-3"
                >
                  <dt className="text-sm font-semibold text-foreground">
                    {capability.title}
                  </dt>
                  <dd className="mt-0.5 text-sm text-muted-foreground">
                    {capability.detail}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="overflow-hidden rounded-2xl bg-(--surface-dark) p-6 text-white lg:col-span-7">
            <div className="flex items-center justify-between gap-3">
              <div className="inline-flex rounded-lg bg-white/10 p-1">
                {(["request", "response"] as const).map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setTab(key)}
                    className={cn(
                      "rounded-md px-3.5 py-1 text-xs font-medium capitalize transition-colors",
                      tab === key
                        ? "bg-white text-black"
                        : "text-white/70 hover:text-white",
                    )}
                  >
                    {key}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={copySnippet}
                aria-label="Copy code snippet"
                className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-white/20"
              >
                {copied ? (
                  <Check className="size-3.5" aria-hidden="true" />
                ) : (
                  <Copy className="size-3.5" aria-hidden="true" />
                )}
                {copied ? "Copied" : "Copy"}
              </button>
            </div>

            <pre className="mt-5 overflow-x-auto font-mono text-xs leading-relaxed text-white/85 sm:text-sm">
              <code>{snippets[tab]}</code>
            </pre>
          </div>
        </div>
      </Container>
    </section>
  );
}
