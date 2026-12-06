import { BarChart3, Link2, Palette, User } from "lucide-react";

const sidebarItems = [
  { label: "Account", icon: User, active: true },
  { label: "Customize", icon: Palette, active: false },
  { label: "Links", icon: Link2, active: false },
  { label: "Analytics", icon: BarChart3, active: false },
] as const;

const statTiles = [
  { label: "Username", value: "@alex", sub: "aurabio.app/alex" },
  { label: "Alias", value: "alex.dev", sub: "Custom domain" },
  { label: "UID", value: "#0042", sub: "Early member" },
  { label: "Profile Views", value: "14,820", sub: "+18% this week" },
] as const;

const mobileCards = [
  {
    name: "Mina Sato",
    handle: "@mina",
    role: "Sound Designer",
    links: ["Ambient Pack 04", "Bandcamp", "Booking"],
    rotate: "-rotate-6 -translate-x-4 translate-y-3",
    bg: "bg-(--surface-dark) text-white",
    muted: "text-white/60",
    pill: "bg-white/10 text-white",
  },
  {
    name: "Alex Rivera",
    handle: "@alex",
    role: "Product Engineer",
    links: ["Design System", "GitHub", "Read.cv"],
    rotate: "rotate-0 z-10",
    bg: "bg-card text-card-foreground",
    muted: "text-muted-foreground",
    pill: "bg-surface-raised text-foreground",
  },
  {
    name: "Jules Chen",
    handle: "@jules",
    role: "Visual Artist",
    links: ["Print Shop", "Instagram", "Archive"],
    rotate: "rotate-6 translate-x-4 translate-y-3",
    bg: "bg-(--surface-dark) text-white",
    muted: "text-white/60",
    pill: "bg-white/10 text-white",
  },
] as const;

export function HeroVisual() {
  return (
    <div className="relative mx-auto w-full max-w-5xl pt-4">
      <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-6">
        {/* Left: tilted desktop Dashboard preview */}
        <div className="lg:col-span-7">
          <div className="overflow-hidden rounded-2xl border border-border/40 bg-(--surface-dark) text-white shadow-2xl transition-transform duration-300 lg:-rotate-1 lg:hover:rotate-0">
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
              <div className="flex items-center gap-1.5">
                <span className="size-2.5 rounded-full bg-white/20" />
                <span className="size-2.5 rounded-full bg-white/20" />
                <span className="size-2.5 rounded-full bg-white/20" />
              </div>
              <span className="font-mono text-[11px] text-white/50">
                aurabio.app/dashboard
              </span>
              <span className="w-8" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-[140px_1fr]">
              <aside className="hidden border-r border-white/10 p-3 sm:block">
                <ul className="space-y-1">
                  {sidebarItems.map((item) => {
                    const Icon = item.icon;
                    return (
                      <li
                        key={item.label}
                        className={`flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium ${
                          item.active
                            ? "bg-white/12 text-white"
                            : "text-white/55"
                        }`}
                      >
                        <Icon className="size-3.5" aria-hidden="true" />
                        {item.label}
                      </li>
                    );
                  })}
                </ul>
              </aside>

              <div className="p-4 text-left sm:p-5">
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {statTiles.map((tile) => (
                    <div
                      key={tile.label}
                      className="rounded-xl border border-white/10 bg-white/[0.04] p-3"
                    >
                      <p className="font-mono text-[10px] tracking-[0.08em] text-white/50 uppercase">
                        {tile.label}
                      </p>
                      <p className="mt-1 truncate font-sans text-sm font-semibold text-white">
                        {tile.value}
                      </p>
                      <p className="mt-0.5 truncate font-mono text-[10px] text-white/45">
                        {tile.sub}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="mt-3 rounded-xl border border-white/10 bg-white/[0.03] p-3.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-white/80">
                      Profile Views
                    </span>
                    <span className="font-mono text-[11px] text-white/50">
                      Last 30 days
                    </span>
                  </div>
                  <svg
                    viewBox="0 0 360 90"
                    className="mt-2 h-20 w-full overflow-visible"
                    aria-hidden="true"
                  >
                    <defs>
                      <linearGradient
                        id="views-area"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop offset="0%" stopColor="#ffffff" stopOpacity="0.28" />
                        <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M0 72 C 45 64, 70 42, 115 48 C 160 54, 195 22, 240 28 C 285 34, 320 12, 360 16 L 360 90 L 0 90 Z"
                      fill="url(#views-area)"
                    />
                    <path
                      d="M0 72 C 45 64, 70 42, 115 48 C 160 54, 195 22, 240 28 C 285 34, 320 12, 360 16"
                      fill="none"
                      stroke="#ffffff"
                      strokeWidth="2"
                    />
                  </svg>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: 3 fanned/overlapping mobile profile cards */}
        <div className="relative flex items-center justify-center py-4 lg:col-span-5">
          <div className="relative flex items-center justify-center">
            {mobileCards.map((card, index) => (
              <div
                key={card.handle}
                className={`w-64 max-w-full rounded-2xl border border-border/40 p-4 text-left shadow-2xl sm:w-48 ${index === 1 ? "" : "hidden sm:block"} ${card.bg} ${card.rotate} -mx-6 first:mx-0 last:mx-0`}
              >
                <div className="flex items-center gap-2.5">
                  <div className="flex size-9 shrink-0 items-center justify-center rounded-full border border-current/15 font-mono text-xs font-semibold">
                    {card.name.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{card.name}</p>
                    <p className={`truncate font-mono text-[11px] ${card.muted}`}>
                      {card.handle}
                    </p>
                  </div>
                </div>
                <p className={`mt-2.5 text-xs ${card.muted}`}>{card.role}</p>
                <div className="mt-3 space-y-1.5">
                  {card.links.map((link) => (
                    <div
                      key={link}
                      className={`truncate rounded-lg px-2.5 py-1.5 text-[11px] font-medium ${card.pill}`}
                    >
                      {link}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
