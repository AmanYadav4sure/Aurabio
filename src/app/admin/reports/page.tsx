import Link from "next/link";

import { requireAdmin } from "@/lib/server/admin";
import {
  listModerationHistory,
  listReports,
} from "@/lib/services/admin-service";
import { profilePath } from "@/lib/urls";
import {
  removeContentAction,
  resolveReportAction,
  restoreProfileAction,
  suspendProfileAction,
} from "../actions";

const STATUSES = ["open", "reviewing", "resolved", "dismissed", "all"] as const;

export const instant = false;

type SearchParams = Promise<{ status?: string; notice?: string; error?: string }>;

export default async function AdminReportsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  // Authorize before fetching reports; the layout gate alone can run after this
  // page has already streamed its content.
  await requireAdmin();

  const params = await searchParams;
  const requested = STATUSES.find((status) => status === params.status) ?? "open";

  const [reports, history] = await Promise.all([
    listReports(requested),
    listModerationHistory(12),
  ]);

  return (
    <div className="space-y-6">
      <header>
        <p className="font-mono text-[10px] tracking-[0.18em] text-white/40 uppercase">
          Moderation
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight md:text-3xl">
          Reports and history
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-white/50">
          Every suspension, restore and content removal is written to the
          moderation history and the admin action log. Nothing is deleted
          silently.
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

      <nav aria-label="Report status" className="flex flex-wrap gap-2">
        {STATUSES.map((status) => (
          <Link
            key={status}
            href={`/admin/reports?status=${status}`}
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
        {reports.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-white/12 px-6 py-10 text-center text-sm text-white/40">
            No reports in this state.
          </p>
        ) : (
          reports.map((report) => (
            <article
              key={report.id}
              className="rounded-2xl border border-white/8 bg-white/[0.025] p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`/admin?q=${encodeURIComponent(report.username ?? report.display_name)}`}
                      className="text-sm font-medium text-white hover:underline"
                    >
                      {report.display_name || report.username || "Unnamed"}
                    </Link>
                    {report.username ? (
                      <Link
                        href={profilePath(report.username)}
                        className="font-mono text-[11px] text-white/40 hover:underline"
                      >
                        @{report.username}
                      </Link>
                    ) : null}
                    {report.moderation_status === "suspended" ? (
                      <span className="rounded-md bg-red-400/15 px-2 py-0.5 font-mono text-[10px] tracking-[0.1em] text-red-200 uppercase">
                        Suspended
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-2 text-xs text-white/70">
                    <span className="font-mono text-[10px] tracking-[0.1em] text-amber-200 uppercase">
                      {report.reason}
                    </span>
                    {report.details ? (
                      <span className="mt-1 block max-w-2xl leading-relaxed text-white/50">
                        {report.details}
                      </span>
                    ) : null}
                  </p>
                  <p className="mt-2 font-mono text-[10px] text-white/30">
                    {new Date(report.created_at).toLocaleString("en-US", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {report.status === "open" || report.status === "reviewing" ? (
                    <>
                      <form action={resolveReportAction}>
                        <input type="hidden" name="reportId" value={report.id} />
                        <input type="hidden" name="status" value="resolved" />
                        <button className="rounded-md border border-emerald-300/30 px-2.5 py-1 text-[11px] text-emerald-200">
                          Mark resolved
                        </button>
                      </form>
                      <form action={resolveReportAction}>
                        <input type="hidden" name="reportId" value={report.id} />
                        <input type="hidden" name="status" value="dismissed" />
                        <button className="rounded-md border border-white/15 px-2.5 py-1 text-[11px] text-white/55">
                          Dismiss
                        </button>
                      </form>
                    </>
                  ) : (
                    <span className="font-mono text-[10px] tracking-[0.1em] text-white/35 uppercase">
                      {report.status}
                    </span>
                  )}

                  {report.moderation_status === "suspended" ? (
                    <form action={restoreProfileAction}>
                      <input type="hidden" name="profileId" value={report.profile_id} />
                      <input type="hidden" name="redirectTo" value={`/admin/reports?status=${requested}`} />
                      <button className="rounded-md border border-emerald-300/30 px-2.5 py-1 text-[11px] text-emerald-200">
                        Restore profile
                      </button>
                    </form>
                  ) : (
                    <details>
                      <summary className="cursor-pointer rounded-md border border-red-300/20 px-2.5 py-1 text-[11px] text-red-200">
                        Suspend…
                      </summary>
                      <form action={suspendProfileAction} className="mt-2 space-y-1">
                        <input type="hidden" name="profileId" value={report.profile_id} />
                        <input type="hidden" name="redirectTo" value={`/admin/reports?status=${requested}`} />
                        <input
                          name="reason"
                          required
                          maxLength={300}
                          placeholder="Public reason"
                          className="h-8 w-48 rounded-md border border-white/12 bg-black/30 px-2 text-[11px]"
                        />
                        <button className="block rounded-md bg-red-400/15 px-2 py-1 text-[11px] text-red-200">
                          Suspend profile
                        </button>
                      </form>
                    </details>
                  )}

                  <details>
                    <summary className="cursor-pointer rounded-md border border-amber-300/20 px-2.5 py-1 text-[11px] text-amber-200">
                      Remove content…
                    </summary>
                    <form action={removeContentAction} className="mt-2 space-y-1">
                      <input type="hidden" name="profileId" value={report.profile_id} />
                      <input type="hidden" name="redirectTo" value={`/admin/reports?status=${requested}`} />
                      <input
                        name="reason"
                        required
                        maxLength={300}
                        placeholder="Reason (recorded)"
                        className="h-8 w-48 rounded-md border border-white/12 bg-black/30 px-2 text-[11px]"
                      />
                      <button className="block rounded-md border border-amber-300/30 px-2 py-1 text-[11px] text-amber-200">
                        Remove public content
                      </button>
                    </form>
                  </details>
                </div>
              </div>
            </article>
          ))
        )}
      </section>

      <section className="rounded-2xl border border-white/8 bg-white/[0.025] p-5">
        <h2 className="text-sm font-medium">Recent moderation history</h2>
        {history.length === 0 ? (
          <p className="mt-2 text-xs text-white/35">
            No moderation actions recorded yet.
          </p>
        ) : (
          <ul className="mt-3 divide-y divide-white/6 text-xs">
            {history.map((event) => (
              <li key={event.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                <span className="text-white/65">
                  <span className="font-mono text-[10px] text-white/35">{event.action}</span>{" "}
                  {event.username ? `@${event.username}` : event.display_name}
                  {event.reason ? (
                    <span className="text-white/35"> — {event.reason}</span>
                  ) : null}
                </span>
                <span className="font-mono text-[10px] text-white/25">
                  {new Date(event.created_at).toISOString().slice(0, 10)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
