import { List as Menu } from "@phosphor-icons/react/ssr";

import { DashboardNav } from "./dashboard-nav";

/**
 * The desktop sidebar is hidden below `lg`; this disclosure keeps every
 * dashboard section reachable on phones and tablets.
 */
export function DashboardMobileNav() {
  return (
    <details className="group rounded-2xl border border-white/8 bg-white/[0.025] p-3 lg:hidden">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-lg px-2 py-1.5 text-sm text-white/80 [&::-webkit-details-marker]:hidden">
        <span className="flex items-center gap-2">
          <Menu className="size-4" aria-hidden="true" />
          Dashboard menu
        </span>
        <span className="font-mono text-[10px] tracking-[0.12em] text-white/35 uppercase group-open:hidden">
          Open
        </span>
        <span className="hidden font-mono text-[10px] tracking-[0.12em] text-white/35 uppercase group-open:inline">
          Close
        </span>
      </summary>
      <div className="mt-2 border-t border-white/8 pt-2">
        <DashboardNav />
      </div>
    </details>
  );
}
