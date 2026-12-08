"use client";

import { useState, type FormEvent } from "react";
import { usePathname } from "next/navigation";

import { FEEDBACK_CATEGORIES, FEEDBACK_CATEGORY_LABELS } from "@/lib/feedback";

export function FeedbackForm() {
  const path = usePathname() ?? "/feedback";
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setState("sending");
    setMessage("");

    try {
      const response = await fetch("/api/feedback", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          category: data.get("category"),
          message: data.get("message"),
          pagePath: path,
          website: data.get("website"),
        }),
      });
      const payload = (await response.json().catch(() => null)) as
        | { message?: string; error?: string }
        | null;

      if (!response.ok) {
        setState("error");
        setMessage(payload?.error ?? "Could not send feedback.");
        return;
      }

      setState("done");
      setMessage(payload?.message ?? "Thanks — the team reviews every report.");
    } catch {
      setState("error");
      setMessage("Could not send feedback. Try again.");
    }
  }

  if (state === "done") {
    return (
      <div className="rounded-2xl border border-border bg-surface p-6" role="status">
        <p className="font-display text-xl">Feedback received.</p>
        <p className="mt-2 text-sm text-muted-foreground">{message}</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-4 rounded-2xl border border-border bg-background p-5">
      <label className="block text-sm font-medium text-foreground">
        What kind of feedback?
        <select
          name="category"
          defaultValue="bug"
          className="mt-1.5 h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm"
        >
          {FEEDBACK_CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {FEEDBACK_CATEGORY_LABELS[category]}
            </option>
          ))}
        </select>
      </label>

      <label className="block text-sm font-medium text-foreground">
        What happened?
        <textarea
          name="message"
          required
          minLength={10}
          maxLength={2000}
          rows={6}
          placeholder="What did you expect, and what happened instead?"
          className="mt-1.5 w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
        />
      </label>

      <div aria-hidden="true" className="hidden">
        <label>
          Leave this empty
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={state === "sending"}
          className="inline-flex h-10 items-center rounded-lg bg-foreground px-4 text-sm font-medium text-background disabled:opacity-50"
        >
          {state === "sending" ? "Sending…" : "Send feedback"}
        </button>
        {state === "error" && message ? (
          <span className="text-xs text-red-600" role="alert">
            {message}
          </span>
        ) : null}
      </div>

      <p className="text-[11px] leading-relaxed text-muted-foreground">
        The current page path is included automatically. Signed-in feedback is
        linked to your account; no email address is collected.
      </p>
    </form>
  );
}
