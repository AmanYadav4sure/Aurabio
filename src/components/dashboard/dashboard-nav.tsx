"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  Globe2,
  LayoutDashboard,
  Link2,
  Music2,
  Palette,
  Plug,
  Settings,
  Sparkles,
  PanelsTopLeft,
  Award,
  Images,
  UserCircle2,
} from "lucide-react";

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
    <nav className="flex flex-col gap-1">
      {ITEMS.map((item) => {
        const Icon = item.icon;
        const active =
          item.href === "/dashboard"
            ? pathname === "/dashboard"
            : pathname.startsWith(item.href.split("?")[0]);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors",
              active
                ? "bg-white/10 text-white"
                : "text-white/60 hover:bg-white/[0.04] hover:text-white",
            )}
          >
            <Icon className="size-4 shrink-0" aria-hidden="true" />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
