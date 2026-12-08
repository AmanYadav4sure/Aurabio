import { requireAdmin } from "@/lib/server/admin";
import { listReservedNames } from "@/lib/services/admin-service";
import { RESERVED_USERNAMES } from "@/lib/username";
import { addReservedNameAction, removeReservedNameAction } from "../actions";

export const instant = false;

type SearchParams = Promise<{ notice?: string; error?: string }>;

export default async function AdminReservedPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  // Authorize before the reservation query; see the layout for the route gate.
  await requireAdmin();

  const params = await searchParams;
  const reserved = await listReservedNames();

  return (
    <div className="space-y-6">
      <header>
        <p className="font-mono text-[10px] tracking-[0.18em] text-white/40 uppercase">
          Reserved names
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight md:text-3xl">
          Handle reservations
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-white/50">
          Reserved handles cannot be claimed. The static list covers routes and
          brand names; entries here add deployment-specific reservations.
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

      <form action={addReservedNameAction} className="flex flex-wrap gap-2">
        <input
          name="name"
          required
          maxLength={30}
          placeholder="handle"
          aria-label="Handle to reserve"
          className="h-9 w-52 rounded-lg border border-white/12 bg-black/25 px-3 font-mono text-xs"
        />
        <button className="h-9 rounded-lg bg-white px-3 text-xs font-medium text-black">
          Reserve name
        </button>
      </form>

      <section className="rounded-2xl border border-white/8 bg-white/[0.025] p-5">
        <h2 className="text-sm font-medium">Database reservations</h2>
        {reserved.length === 0 ? (
          <p className="mt-2 text-xs text-white/35">
            No extra reservations. The static reserved list still applies.
          </p>
        ) : (
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {reserved.map((row) => (
              <li
                key={row.name}
                className="flex items-center justify-between rounded-lg border border-white/8 bg-black/20 px-3 py-2"
              >
                <span className="font-mono text-xs text-white/75">{row.name}</span>
                <form action={removeReservedNameAction}>
                  <input type="hidden" name="name" value={row.name} />
                  <button className="text-[11px] text-white/35 hover:text-red-200">
                    Release
                  </button>
                </form>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="rounded-2xl border border-white/8 bg-white/[0.025] p-5">
        <h2 className="text-sm font-medium">Static reservations</h2>
        <p className="mt-1 text-[11px] text-white/35">
          Built into the username validator; these cannot be removed.
        </p>
        <ul className="mt-3 flex flex-wrap gap-1.5">
          {[...RESERVED_USERNAMES].sort().map((name) => (
            <li
              key={name}
              className="rounded-md border border-white/8 bg-white/[0.03] px-2 py-1 font-mono text-[10px] text-white/45"
            >
              {name}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
