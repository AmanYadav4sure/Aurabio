"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import {
  ChartBar,
  Globe,
  SquaresFour,
  Link as LinkIcon,
  MusicNotes,
  Palette,
  Plug,
  GearSix,
  PencilSimple,
  Layout,
  Medal,
  Images,
  UserCircle,
} from "@phosphor-icons/react/ssr";
import { cn } from "@/lib/utils";

const GROUPS = [
  {
    label: "Workspace",
    items: [
      { href: "/dashboard", label: "Overview", icon: SquaresFour },
      { href: "/dashboard/editor", label: "Edit profile", icon: PencilSimple },
      { href: "/dashboard/templates", label: "Templates", icon: Layout },
      { href: "/dashboard/badges", label: "Badges", icon: Medal },
      { href: "/dashboard/media", label: "Media library", icon: Images },
    ],
  },
  {
    label: "Customize",
    items: [
      { href: "/dashboard/profile", label: "Profile", icon: UserCircle },
      {
        href: "/dashboard/editor?panel=appearance",
        label: "Appearance",
        icon: Palette,
      },
      {
        href: "/dashboard/editor?panel=music",
        label: "Music",
        icon: MusicNotes,
      },
      {
        href: "/dashboard/editor?panel=socials",
        label: "Social links",
        icon: LinkIcon,
      },
      {
        href: "/dashboard/editor?panel=widgets",
        label: "Widgets",
        icon: SquaresFour,
      },
    ],
  },
  {
    label: "Manage",
    items: [
      { href: "/dashboard/integrations", label: "Integrations", icon: Plug },
      { href: "/dashboard/domains", label: "Domains", icon: Globe },
      { href: "/dashboard/analytics", label: "Analytics", icon: ChartBar },
      { href: "/dashboard/settings", label: "Settings", icon: GearSix },
    ],
  },
] as const;

export function DashboardNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <Suspense
      fallback={
        <DashboardNavMarkup
          pathname={pathname}
          panel={null}
          onNavigate={onNavigate}
        />
      }
    >
      <DashboardNavContent pathname={pathname} onNavigate={onNavigate} />
    </Suspense>
  );
}

function DashboardNavContent({
  pathname,
  onNavigate,
}: {
  pathname: string;
  onNavigate?: () => void;
}) {
  const searchParams = useSearchParams();
  return (
    <DashboardNavMarkup
      pathname={pathname}
      panel={searchParams.get("panel")}
      onNavigate={onNavigate}
    />
  );
}

function DashboardNavMarkup({
  pathname,
  panel,
  onNavigate,
}: {
  pathname: string;
  panel: string | null;
  onNavigate?: () => void;
}) {
  return (
    <nav aria-label="Workspace" className="space-y-5">
      {GROUPS.map((group) => (
        <div key={group.label}>
          <h2 className="px-3 pb-1.5 text-xs font-semibold text-[var(--workspace-muted,#a1a1aa)]">
            {group.label}
          </h2>
          <ul className="space-y-0.5">
            {group.items.map((item) => {
              const Icon = item.icon;
              const [path, query] = item.href.split("?");
              const active =
                pathname === path &&
                (query
                  ? panel === new URLSearchParams(query).get("panel")
                  : path !== "/dashboard/editor" || !panel);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    prefetch={false}
                    onClick={onNavigate}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex min-h-10 items-center gap-3 rounded-lg px-3 text-[13px] font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#26743a]",
                      active
                        ? "bg-[#e0edc9] text-[#174d16]"
                        : "text-[var(--workspace-nav,#a1a1aa)] hover:bg-[var(--workspace-hover,#24232b)] hover:text-[var(--workspace-ink,#fff)]",
                    )}
                  >
                    <Icon className="size-[18px] shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}
