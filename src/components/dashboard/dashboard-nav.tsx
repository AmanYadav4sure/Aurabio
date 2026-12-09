"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChartBar as BarChart3, Globe as Globe2, SquaresFour as LayoutDashboard, Link as Link2, MusicNotes as Music2, Palette, Plug, GearSix as Settings, Sparkle as Sparkles, Layout as PanelsTopLeft, Medal as Award, Images, UserCircle as UserCircle2 } from "@phosphor-icons/react/ssr";

import { cn } from "@/lib/utils";

const ITEMS = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/editor", label: "Edit profile", icon: Sparkles },
  { href: "/dashboard/templates", label: "Templates", icon: PanelsTopLeft },
  { href: "/dashboard/badges", label: "Badges", icon: Award },
  { href: "/dashboard/media", label: "Media library", icon: Images },
  { href: "/dashboard/profile", label: "Profile", icon: UserCircle2 },
  { href: "/dashboard/editor?panel=appearance", label: "Appearance", icon: Palette },
  { href: "/dashboard/editor?panel=music", label: "Music", icon: Music2 },
  { href: "/dashboard/editor?panel=socials", label: "Social links", icon: Link2 },
  { href: "/dashboard/editor?panel=widgets", label: "Widgets", icon: Sparkles },
  { href: "/dashboard/integrations", label: "Integrations", icon: Plug },
  { href: "/dashboard/domains", label: "Domains", icon: Globe2 },
  { href: "/dashboard/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
] as const;

export function DashboardNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="Dashboard sections" className="flex flex-col gap-1">
      {ITEMS.map((item) => {
        const Icon = item.icon;
        const active =
          item.href === "/dashboard"
            ? pathname === "/dashboard"
            : item.href.includes("?")
              ? false
              : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "group flex min-h-10 items-center gap-3 rounded-xl px-3 py-2 text-[13px] font-medium transition-all duration-200",
              active
                ? "bg-violet-400/15 text-violet-100 ring-1 ring-violet-300/15"
                : "text-white/55 hover:bg-white/[0.07] hover:text-white",
            )}
            aria-current={active ? "page" : undefined}
          >
            <Icon className={cn("size-[18px] shrink-0 transition-transform duration-200 group-hover:scale-110", active && "text-violet-300")} weight={active ? "fill" : "regular"} aria-hidden="true" />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
