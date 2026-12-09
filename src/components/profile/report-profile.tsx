"use client";

import { useState, type FormEvent } from "react";
import { Flag } from "@phosphor-icons/react/ssr";

const REASONS = [
  { value: "spam", label: "Spam or scams" },
  { value: "impersonation", label: "Impersonation" },
  { value: "harassment", label: "Harassment" },
  { value: "adult", label: "Adult content" },
  { value: "other", label: "Something else" },
] as const;

/**
 * Report flow for a public profile. Reports require a signed-in account (the
 * API enforces it), are rate limited and stored with an open moderation status
 * for later review.
 */
export function ReportProfile({ username }: { username: string }) {
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setState("sending");
    setMessage("");

    try {
      const response = await fetch("/api/profile/report", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          username,
          reason: data.get("reason"),
          details: data.get("details") ?? "",
        }),
      });
      const payload = (await response.json().catch(() => null)) as
        | { message?: string; error?: string }
        | null;

      if (!response.ok) {
        setState("error");
        setMessage(payload?.error ?? "Could not send the report.");
        return;
      }

      setState("done");
      setMessage(payload?.message ?? "Thanks — a moderator will review this.");
    } catch {
      setState("error");
      setMessage("Could not send the report.");
    }
  }

  if (state === "done") {
    return (
      <p className="text-center text-[11px] text-foreground/50" role="status">
        {message}
      </p>
    );
  }

  return (
    <div className="text-center">
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-1.5 text-[11px] text-foreground/40 underline-offset-4 hover:text-foreground/70 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          <Flag className="size-3" aria-hidden="true" />
          Report this profile
        </button>
      ) : (
        <form
          onSubmit={submit}
          className="mx-auto mt-1 max-w-xs rounded-xl border border-foreground/10 bg-background/95 p-3 text-left shadow-sm"
        >
          <label className="block text-[11px] font-medium text-foreground/60">
            Reason
            <select
              name="reason"
              defaultValue="spam"
              className="mt-1 h-8 w-full rounded-md border border-foreground/15 bg-background px-2 text-xs text-foreground"
            >
              {REASONS.map((reason) => (
                <option key={reason.value} value={reason.value}>
                  {reason.label}
                </option>
              ))}
            </select>
          </label>
          <label className="mt-2 block text-[11px] font-medium text-foreground/60">
            Details (optional)
            <textarea
              name="details"
              maxLength={500}
              rows={2}
              className="mt-1 w-full resize-y rounded-md border border-foreground/15 bg-background px-2 py-1.5 text-xs text-foreground"
              placeholder="What should a moderator know?"
            />
          </label>
          <div className="mt-2 flex items-center gap-2">
            <button
              type="submit"
              disabled={state === "sending"}
              className="inline-flex h-8 items-center rounded-md bg-foreground px-3 text-xs font-medium text-background disabled:opacity-50"
            >
              {state === "sending" ? "Sending…" : "Send report"}
            </button>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="text-[11px] text-foreground/45 hover:text-foreground/70"
            >
              Cancel
            </button>
          </div>
          {state === "error" && message ? (
            <p className="mt-2 text-[11px] text-red-600" role="alert">
              {message}
            </p>
          ) : null}
          <p className="mt-2 text-[10px] leading-relaxed text-foreground/35">
            You need to be signed in. Reports are reviewed manually.
          </p>
        </form>
      )}
    </div>
  );
}
