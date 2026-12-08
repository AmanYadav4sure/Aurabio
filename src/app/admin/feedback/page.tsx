import Link from "next/link";

import {
  FEEDBACK_CATEGORY_LABELS,
  type FeedbackCategory,
  type FeedbackStatus,
} from "@/lib/feedback";
import { requireAdmin } from "@/lib/server/admin";
import {
  getFeedbackStats,
  listFeedback,
} from "@/lib/services/feedback-service";
import { updateFeedbackStatusAction } from "../actions";

export const instant = false;

const STATUSES: Array<FeedbackStatus | "all"> = [
  "new",
  "reviewing",
  "resolved",
  "all",
];

type SearchParams = Promise<{ status?: string; notice?: string; error?: string }>;

export default async function AdminFeedbackPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  // Authorize before the feedback query so nothing is fetched for a visitor
  // who is not an administrator (see the layout for the route-level gate).
  await requireAdmin();

  const params = await searchParams;
  const requested = STATUSES.find((status) => status === params.status) ?? "new";

  const [feedback, stats] = await Promise.all([
    listFeedback(requested),
    getFeedbackStats(),
  ]);

  return (
    <div className="space-y-6">
      <header>
        <p className="font-mono text-[10px] tracking-[0.18em] text-white/40 uppercase">
          Closed beta
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight md:text-3xl">
          Feedback and beta signals
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-white/50">
          Bug reports and ideas from testers, plus basic onboarding events. No
          contact details or IP addresses are collected.
        </p>
      </header>

      {params.notice ? (
        <p className="rounded-lg border border-emerald-400/20 bg-emerald-400/10 px-4 py-2 text-xs text-emerald-100">
          {params.notice}
        </p>
      ) : null}
      {params.error ? (
        <p className="rounded-lg border border-red-400/20 bg-red-400/10 px-4 py-2 text-xs text-red-100">
          {params.error}
        </p>
      ) : null}

      <section className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {[
          { label: "New feedback", value: stats.newCount },
          { label: "Total feedback", value: stats.total },
          { label: "Onboarding completions", value: stats.onboardingCompleted },
          { label: "Profile publications", value: stats.profilesPublished },
        ].map((item) => (
          <div key={item.label} className="rounded-xl border border-white/8 bg-white/[0.025] p-4">
            <p className="font-mono text-[10px] tracking-[0.14em] text-white/40 uppercase">
              {item.label}
            </p>
            <p className="mt-2 text-xl font-semibold">{item.value}</p>
          </div>
        ))}
      </section>

      <nav aria-label="Feedback status" className="flex flex-wrap gap-2">
        {STATUSES.map((status) => (
          <Link
            key={status}
            href={`/admin/feedback?status=${status}`}
            aria-current={requested === status ? "true" : undefined}
            className={`rounded-md border px-3 py-1.5 text-xs capitalize ${
              requested === status
                ? "border-white/25 bg-white/12 text-white"
                : "border-white/10 text-white/50 hover:text-white"
            }`}
          >
            {status}
          </Link>
        ))}
      </nav>

      <section className="space-y-3">
        {feedback.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-white/12 px-6 py-10 text-center text-sm text-white/40">
            No feedback in this state.
          </p>
        ) : (
          feedback.map((row) => (
            <article
              key={row.id}
              className="rounded-2xl border border-white/8 bg-white/[0.025] p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-white/8 px-2 py-0.5 font-mono text-[10px] tracking-[0.1em] text-amber-200 uppercase">
                      {FEEDBACK_CATEGORY_LABELS[row.category as FeedbackCategory] ??
                        row.category}
                    </span>
                    <span className="font-mono text-[10px] tracking-[0.1em] text-white/35 uppercase">
                      {row.status}
                    </span>
                    <span className="text-xs text-white/50">
                      {row.username ? `@${row.username}` : "Signed-out tester"}
                    </span>
                  </div>
                  <p className="mt-2 max-w-3xl whitespace-pre-wrap text-sm leading-relaxed text-white/75">
                    {row.message}
                  </p>
                  <p className="mt-2 font-mono text-[10px] text-white/30">
                    {row.page_path ?? "unknown page"} ·{" "}
                    {new Date(row.created_at).toLocaleString("en-US", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {row.status !== "reviewing" ? (
                    <form action={updateFeedbackStatusAction}>
                      <input type="hidden" name="feedbackId" value={row.id} />
                      <input type="hidden" name="status" value="reviewing" />
                      <button className="rounded-md border border-white/15 px-2.5 py-1 text-[11px] text-white/65">
                        Mark reviewing
                      </button>
                    </form>
                  ) : null}
                  {row.status !== "resolved" ? (
                    <form action={updateFeedbackStatusAction}>
                      <input type="hidden" name="feedbackId" value={row.id} />
                      <input type="hidden" name="status" value="resolved" />
                      <button className="rounded-md border border-emerald-300/30 px-2.5 py-1 text-[11px] text-emerald-200">
                        Resolve
                      </button>
                    </form>
                  ) : (
                    <form action={updateFeedbackStatusAction}>
                      <input type="hidden" name="feedbackId" value={row.id} />
                      <input type="hidden" name="status" value="new" />
                      <button className="rounded-md border border-white/15 px-2.5 py-1 text-[11px] text-white/55">
                        Reopen
                      </button>
                    </form>
                  )}
                </div>
              </div>
            </article>
          ))
        )}
      </section>
    </div>
  );
}
