import Link from "next/link";

import { requireAdmin } from "@/lib/server/admin";
import { getSql } from "@/lib/db";
import { PROFILE_TEMPLATES } from "@/lib/profile-document";
import {
  getAdminOverview,
  searchProfiles,
  type AdminProfileRow,
} from "@/lib/services/admin-service";
import { profilePath } from "@/lib/urls";
import { removeContentAction, restoreProfileAction, suspendProfileAction } from "./actions";

/** Admin data is request-time only and must never be prerendered. */
export const instant = false;

type SearchParams = Promise<{ q?: string; page?: string; notice?: string; error?: string }>;

function formatBytes(bytes: number): string {
  if (!bytes) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const index = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
  return `${(bytes / 1024 ** index).toFixed(index === 0 ? 0 : 1)} ${units[index]}`;
}

function StatusBadge({ row }: { row: AdminProfileRow }) {
  const suspended = row.moderation_status === "suspended";
  return (
    <span
      className={`rounded-md px-2 py-0.5 font-mono text-[10px] tracking-[0.1em] uppercase ${
        suspended
          ? "bg-red-400/15 text-red-200"
          : row.is_published
            ? "bg-emerald-400/15 text-emerald-200"
            : "bg-white/8 text-white/45"
      }`}
    >
      {suspended ? "Suspended" : row.is_published ? "Published" : "Draft"}
    </span>
  );
}

export default async function AdminOverviewPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  // Authorize in the page itself, before any query. The layout also gates the
  // route, but a streamed layout can finish after the page has rendered, which
  // would otherwise leak admin data into a 404 response.
  await requireAdmin();

  const params = await searchParams;
  const query = (params.q ?? "").trim().slice(0, 60);
  const page = Math.max(1, Number.parseInt(params.page ?? "1", 10) || 1);

  const [overview, profiles, savedTemplateRows, recentTemplateRows] = await Promise.all([
    getAdminOverview(),
    searchProfiles(query, page),
    getSql()`select count(*)::int as total from saved_profile_templates where deleted_at is null`,
    getSql()`select s.name, p.username, s.created_at from saved_profile_templates s join profiles p on p.id = s.profile_id where s.deleted_at is null order by s.created_at desc limit 20`,
  ]);
  const savedTemplates = Number((savedTemplateRows as unknown as Array<{ total: number }>)[0]?.total ?? 0);
  const recentTemplates = recentTemplateRows as unknown as Array<{ name: string; username: string | null; created_at: string }>;

  return (
    <div className="space-y-8">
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

      <header>
        <p className="font-mono text-[10px] tracking-[0.18em] text-white/40 uppercase">
          Overview
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight md:text-3xl">Platform</h1>
      </header>

      <section className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {[
          { label: "Registered users", value: overview.users },
          { label: "Built-in templates", value: PROFILE_TEMPLATES.length },
          { label: "User designs", value: savedTemplates },
          { label: "Published", value: overview.published },
          { label: "Unpublished", value: overview.unpublished },
          { label: "Suspended", value: overview.suspended },
          { label: "Domains", value: overview.domains },
          { label: "Verified domains", value: overview.verifiedDomains },
          { label: "Open reports", value: overview.openReports },
          { label: "Storage", value: formatBytes(overview.storageBytes) },
        ].map((item) => (
          <div key={item.label} className="rounded-xl border border-white/8 bg-white/[0.025] p-4">
            <p className="font-mono text-[10px] tracking-[0.14em] text-white/40 uppercase">
              {item.label}
            </p>
            <p className="mt-2 text-xl font-semibold">{item.value}</p>
          </div>
        ))}
      </section>

      <section className="rounded-xl border border-white/8 bg-white/[0.025] p-4">
        <h2 className="text-sm font-medium">Recent user templates</h2>
        <p className="mt-1 text-xs text-white/45">Saved designs across all accounts.</p>
        {recentTemplates.length ? (
          <ul className="mt-4 divide-y divide-white/8">
            {recentTemplates.map((template, index) => (
              <li key={`${template.username}-${template.name}-${index}`} className="flex items-center justify-between gap-3 py-2 text-sm">
                <span className="truncate text-white/85">{template.name}</span>
                <span className="shrink-0 font-mono text-xs text-white/45">@{template.username ?? "unclaimed"}</span>
              </li>
            ))}
          </ul>
        ) : <p className="mt-4 text-xs text-white/45">No saved designs yet.</p>}
      </section>

      <section className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <div className="rounded-2xl border border-white/8 bg-white/[0.025] p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-sm font-medium">Users</h2>
            <form action="/admin" method="get" role="search" className="flex gap-2">
              <input
                type="search"
                name="q"
                defaultValue={query}
                placeholder="Handle, name or Clerk ID"
                aria-label="Search users"
                className="h-9 w-56 rounded-lg border border-white/12 bg-black/25 px-3 text-xs text-white placeholder:text-white/30"
              />
              <button
                type="submit"
                className="h-9 rounded-lg border border-white/12 px-3 text-xs text-white/70 hover:bg-white/8"
              >
                Search
              </button>
            </form>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-white/10 text-[10px] tracking-[0.12em] text-white/35 uppercase">
                  <th className="py-2 pr-3">Profile</th>
                  <th className="py-2 pr-3">Status</th>
                  <th className="py-2 pr-3">Reports</th>
                  <th className="py-2 pr-3">Created</th>
                  <th className="py-2">Moderation</th>
                </tr>
              </thead>
              <tbody>
                {profiles.rows.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-6 text-center text-white/40">
                      No profiles match.
                    </td>
                  </tr>
                ) : (
                  profiles.rows.map((row) => (
                    <tr key={row.id} className="border-b border-white/6 align-top">
                      <td className="py-3 pr-3">
                        <p className="font-medium text-white">
                          {row.display_name || row.username || "Unnamed"}
                        </p>
                        <p className="font-mono text-[11px] text-white/40">
                          {row.username ? (
                            <Link href={profilePath(row.username)} className="hover:underline">
                              @{row.username}
                            </Link>
                          ) : (
                            "no handle"
                          )}
                        </p>
                        {row.bio ? (
                          <p className="mt-1 line-clamp-2 max-w-xs text-[11px] text-white/40">
                            {row.bio}
                          </p>
                        ) : null}
                      </td>
                      <td className="py-3 pr-3">
                        <StatusBadge row={row} />
                        {!row.is_visible ? (
                          <p className="mt-1 text-[10px] text-white/35">Hidden by owner</p>
                        ) : null}
                      </td>
                      <td className="py-3 pr-3">
                        <Link
                          href={`/admin/reports?status=open`}
                          className={`font-mono ${row.open_reports > 0 ? "text-amber-200" : "text-white/30"}`}
                        >
                          {row.open_reports}
                        </Link>
                      </td>
                      <td className="py-3 pr-3 font-mono text-[10px] text-white/35">
                        {row.created_at.slice(0, 10)}
                      </td>
                      <td className="py-3">
                        {row.moderation_status === "suspended" ? (
                          <form action={restoreProfileAction} className="space-y-1">
                            <input type="hidden" name="profileId" value={row.id} />
                            <input type="hidden" name="redirectTo" value={`/admin?q=${encodeURIComponent(query)}`} />
                            <button className="rounded-md border border-emerald-300/30 px-2 py-1 text-[11px] text-emerald-200">
                              Restore
                            </button>
                          </form>
                        ) : (
                          <details>
                            <summary className="cursor-pointer text-[11px] text-white/50">Suspend…</summary>
                            <form action={suspendProfileAction} className="mt-2 space-y-1">
                              <input type="hidden" name="profileId" value={row.id} />
                              <input type="hidden" name="redirectTo" value={`/admin?q=${encodeURIComponent(query)}`} />
                              <input
                                name="reason"
                                required
                                maxLength={300}
                                placeholder="Public reason"
                                className="h-8 w-44 rounded-md border border-white/12 bg-black/30 px-2 text-[11px]"
                              />
                              <button className="block rounded-md bg-red-400/15 px-2 py-1 text-[11px] text-red-200">
                                Suspend profile
                              </button>
                            </form>
                          </details>
                        )}
                        <details className="mt-2">
                          <summary className="cursor-pointer text-[11px] text-white/35">Remove content…</summary>
                          <form action={removeContentAction} className="mt-2 space-y-1">
                            <input type="hidden" name="profileId" value={row.id} />
                            <input type="hidden" name="redirectTo" value={`/admin?q=${encodeURIComponent(query)}`} />
                            <input
                              name="reason"
                              required
                              maxLength={300}
                              placeholder="Reason (recorded)"
                              className="h-8 w-44 rounded-md border border-white/12 bg-black/30 px-2 text-[11px]"
                            />
                            <button className="block rounded-md border border-amber-300/30 px-2 py-1 text-[11px] text-amber-200">
                              Remove public content
                            </button>
                            <p className="max-w-48 text-[10px] leading-relaxed text-white/30">
                              Clears bio, headline, banner, sections, links and widgets. Logged.
                            </p>
                          </form>
                        </details>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {profiles.pages > 1 ? (
            <nav aria-label="User pages" className="mt-4 flex items-center justify-between text-xs">
              {profiles.page > 1 ? (
                <Link
                  href={`/admin?q=${encodeURIComponent(query)}&page=${profiles.page - 1}`}
                  className="text-white/60 hover:text-white"
                >
                  Previous
                </Link>
              ) : (
                <span />
              )}
              <span className="font-mono text-[10px] text-white/35">
                {profiles.page} / {profiles.pages}
              </span>
              {profiles.page < profiles.pages ? (
                <Link
                  href={`/admin?q=${encodeURIComponent(query)}&page=${profiles.page + 1}`}
                  className="text-white/60 hover:text-white"
                >
                  Next
                </Link>
              ) : (
                <span />
              )}
            </nav>
          ) : null}
        </div>

        <div className="space-y-4">
          <section className="rounded-2xl border border-white/8 bg-white/[0.025] p-4">
            <h2 className="text-sm font-medium">Recent signups</h2>
            <ul className="mt-3 space-y-2 text-xs">
              {overview.recentSignups.length === 0 ? (
                <li className="text-white/35">No accounts yet.</li>
              ) : (
                overview.recentSignups.map((row) => (
                  <li key={row.clerk_user_id} className="flex items-center justify-between gap-2">
                    <span className="truncate text-white/65">
                      {row.display_name || row.username || "Unnamed"}
                    </span>
                    <span className="shrink-0 font-mono text-[10px] text-white/30">
                      {row.created_at.slice(0, 10)}
                    </span>
                  </li>
                ))
              )}
            </ul>
          </section>

          <section className="rounded-2xl border border-white/8 bg-white/[0.025] p-4">
            <h2 className="text-sm font-medium">Recent admin actions</h2>
            <ul className="mt-3 space-y-2 text-xs">
              {overview.recentActions.length === 0 ? (
                <li className="text-white/35">No actions recorded.</li>
              ) : (
                overview.recentActions.map((row, index) => (
                  <li key={`${row.created_at}-${index}`} className="leading-relaxed">
                    <span className="font-mono text-[10px] text-white/35">{row.action}</span>
                    <span className="block truncate text-white/55">{row.target_label ?? "—"}</span>
                  </li>
                ))
              )}
            </ul>
          </section>
        </div>
      </section>
    </div>
  );
}
