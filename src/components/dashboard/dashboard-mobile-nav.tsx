"use client";

import { useRef } from "react";
import { List as Menu } from "@phosphor-icons/react/ssr";

import { DashboardNav } from "./dashboard-nav";

/**
 * The desktop sidebar is hidden below `lg`; this disclosure keeps every
 * dashboard section reachable on phones and tablets.
 */
export function DashboardMobileNav() {
  const detailsRef = useRef<HTMLDetailsElement>(null);
  return (
    <details
      ref={detailsRef}
      className="group rounded-2xl border border-[#dce5d1] bg-[#fffef6] p-2 text-[#141710] lg:hidden"
    >
      <summary className="flex min-h-10 cursor-pointer list-none items-center justify-between gap-3 rounded-lg px-2 text-sm font-medium focus-visible:outline-2 focus-visible:outline-[#7950c5] [&::-webkit-details-marker]:hidden">
        <span className="flex items-center gap-2">
          <Menu className="size-4" aria-hidden="true" />
          Dashboard menu
        </span>
        <span className="text-xs text-[#71717a] group-open:hidden">Open</span>
        <span className="hidden text-xs text-[#71717a] group-open:inline">
          Close
        </span>
      </summary>
      <div className="mt-2 max-h-[70dvh] overflow-y-auto border-t border-[#e4e4e7] p-2">
        <DashboardNav
          onNavigate={() => {
            if (detailsRef.current) detailsRef.current.open = false;
          }}
        />
      </div>
    </details>
  );
}
