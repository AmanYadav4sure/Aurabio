"use client";

import { memo, type ReactNode } from "react";
import Link from "next/link";
import { ArrowUpRight, Calendar, Clock, Eye, Folder, Image as ImageIcon, List } from "@phosphor-icons/react/ssr";
import type { Icon as LucideIcon } from "@phosphor-icons/react";

import { siteConfig } from "@/config/site";
import {
  categoryLabel,
  enabledWidgets,
  getMusicWidget,
  normalizeProfileDocument,
  visibleSections,
  visibleSocials,
  type ProfileDocument,
  type ProfileThemeState,
  type ProfileWidget,
} from "@/lib/profile-document";
import { cn } from "@/lib/utils";
import { profileBadges } from "@/lib/badges";
import { MusicPlayer } from "@/components/profile/music-player";
import { SocialPlatformIcon } from "@/components/profile/social-platform-icon";
import { CursorFollower } from "@/components/profile/cursor-follower";
import AnimatedContent from "@/components/AnimatedContent";
import "./profile-template.css";
import "./profile-template-designs.css";
import {
  CursorGlow,
  GithubRepos,
  LiveClock,
} from "@/components/profile/profile-widgets";

const SOCIAL_LABELS: Record<string, string> = {
  website: "Website", x: "X", instagram: "Instagram", github: "GitHub",
  youtube: "YouTube", tiktok: "TikTok", twitch: "Twitch", linkedin: "LinkedIn",
  discord: "Discord", spotify: "Spotify", email: "Email", telegram: "Telegram",
  reddit: "Reddit", facebook: "Facebook", pinterest: "Pinterest",
};

const palettes = {
  noir: {
    shell: "bg-[#070708] text-white",
    muted: "text-white/58",
    subtle: "text-white/38",
    card: "border-white/10 bg-white/[0.045]",
    line: "border-white/10",
    chip: "border-white/12 bg-white/[0.06] text-white/70",
    social: "border-white/10 bg-white/[0.06] text-white/70 hover:text-white",
  },
  paper: {
    shell: "bg-[#f2efe7] text-[#17150f]",
    muted: "text-[#17150f]/65",
    subtle: "text-[#17150f]/45",
    card: "border-black/10 bg-white/60",
    line: "border-black/10",
    chip: "border-black/10 bg-black/[0.04] text-black/65",
    social: "border-black/10 bg-white/70 text-black/65 hover:text-black",
  },
  slate: {
    shell: "bg-[#101318] text-[#eef1f6]",
    muted: "text-[#eef1f6]/60",
    subtle: "text-[#eef1f6]/40",
    card: "border-white/10 bg-white/[0.05]",
    line: "border-white/10",
    chip: "border-white/12 bg-white/[0.07] text-white/70",
    social: "border-white/10 bg-white/[0.07] text-white/70 hover:text-white",
  },
} as const;

const fontClass = {
  sans: "font-sans",
  serif: "font-[family-name:var(--font-instrument-serif)]",
  mono: "font-mono",
} as const;

/** Fixed positions keep server and client markup identical. */
const PARTICLES = [
  { left: "8%", top: "14%", delay: "0s", size: 3 },
  { left: "82%", top: "8%", delay: "-2s", size: 2 },
  { left: "68%", top: "26%", delay: "-4s", size: 4 },
  { left: "22%", top: "38%", delay: "-1s", size: 2 },
  { left: "91%", top: "48%", delay: "-3s", size: 3 },
  { left: "12%", top: "62%", delay: "-5s", size: 2 },
  { left: "54%", top: "72%", delay: "-2.5s", size: 3 },
  { left: "34%", top: "84%", delay: "-4.5s", size: 2 },
  { left: "76%", top: "88%", delay: "-1.5s", size: 3 },
  { left: "46%", top: "12%", delay: "-3.5s", size: 2 },
] as const;

type Palette = (typeof palettes)[keyof typeof palettes];

/** Fire-and-forget social click count; never blocks navigation. */
function trackLinkClick(username: string, platform: string) {
  if (typeof navigator === "undefined" || !username) return;
  const body = JSON.stringify({ kind: "link", username, platform });

  try {
    if (typeof navigator.sendBeacon === "function") {
      navigator.sendBeacon(
        "/api/profile/track",
        new Blob([body], { type: "application/json" }),
      );
      return;
    }
  } catch {
    // Fall through to fetch.
  }

  void fetch("/api/profile/track", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body,
    keepalive: true,
  }).catch(() => {});
}

function backgroundBase(theme: ProfileThemeState): string | null {
  switch (theme.backgroundKind) {
    case "solid":
      return theme.backgroundColor;
    case "gradient":
    case "animated":
      return `linear-gradient(135deg, ${theme.gradientFrom}, ${theme.gradientTo})`;
    default:
      return null;
  }
}

function Avatar({ doc, palette }: { doc: ProfileDocument; palette: Palette }) {
  const size = "size-20";

  if (doc.avatarUrl) {
    return (
      <img
        src={doc.avatarUrl}
        alt={doc.displayName}
        width={80}
        height={80}
        loading="lazy"
        className={cn(
          size,
          "rounded-full border-2 object-cover shadow-[0_18px_40px_-22px_rgba(0,0,0,0.9)]",
          palette.line,
        )}
        style={{ borderColor: doc.theme.accent }}
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      className={cn(
        size,
        "flex items-center justify-center rounded-full border-2 text-2xl font-semibold",
        palette.card,
      )}
      style={{ borderColor: doc.theme.accent }}
    >
      {(doc.displayName.trim().charAt(0) || "A").toUpperCase()}
    </span>
  );
}

function WidgetCard({
  widget,
  palette,
  interactive,
}: {
  widget: ProfileWidget;
  palette: Palette;
  interactive: boolean;
}) {
  if (widget.kind === "link") {
    const title = widget.config.title || "Link";
    const url = widget.config.url;

    return (
      <div
        className={cn(
          "flex items-center justify-between gap-3 rounded-xl border px-3.5 py-3",
          palette.card,
        )}
      >
        <span className="truncate text-sm font-medium">{title}</span>
        {url && interactive ? (
          <a
            href={url}
            target="_blank"
            rel="noreferrer noopener"
            aria-label={`Open ${title}`}
            className={cn("shrink-0", palette.subtle)}
          >
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </a>
        ) : (
          <ArrowUpRight className={cn("size-4 shrink-0", palette.subtle)} aria-hidden="true" />
        )}
      </div>
    );
  }

  return (
    <div className={cn("rounded-xl border px-3.5 py-3", palette.card)}>
      <p className="text-sm font-medium">{widget.config.title || "Note"}</p>
      {widget.config.body ? (
        <p className={cn("mt-1 text-xs leading-relaxed whitespace-pre-line", palette.muted)}>
          {widget.config.body}
        </p>
      ) : null}
    </div>
  );
}

function StatCard({
  widget,
  palette,
  icon: Icon,
  children,
}: {
  widget: ProfileWidget;
  palette: Palette;
  icon: LucideIcon;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "flex items-center justify-between gap-3 rounded-xl border px-3.5 py-3",
        palette.card,
      )}
    >
      <div className="flex min-w-0 items-center gap-2.5">
        <Icon className={cn("size-3.5 shrink-0", palette.subtle)} aria-hidden="true" />
        <span className={cn("truncate text-xs", palette.muted)}>
          {widget.config.title || "Live"}
        </span>
      </div>
      {children}
    </div>
  );
}

function ProfileContent({ children, className, reduced, distance, stagger }: {
  children: ReactNode;
  className: string;
  reduced: boolean;
  distance: number;
  stagger: number;
}) {
  if (reduced) return <div className={className}>{children}</div>;
  return (
    <AnimatedContent className={className} distance={distance} duration={0.65} stagger={stagger} trigger="mount">
      {children}
    </AnimatedContent>
  );
}

export const ProfileRenderer = memo(function ProfileRenderer({
  document,
  interactive = true,
  stats,
  featured = false,
  fullPage = false,
  footer,
  className,
  compact = false,
  previewTrackSource,
  trackInteractions = interactive,
  showMilestones = true,
}: {
  document: ProfileDocument;
  interactive?: boolean;
  stats?: { views?: number };
  featured?: boolean;
  fullPage?: boolean;
  footer?: ReactNode;
  className?: string;
  compact?: boolean;
  previewTrackSource?: string;
  trackInteractions?: boolean;
  showMilestones?: boolean;
}) {
  const doc = normalizeProfileDocument(document);
  const palette = palettes[doc.theme.background];
  const socials = visibleSocials(doc);
  const sections = visibleSections(doc);
  const music = getMusicWidget(doc);
  const widgets = enabledWidgets(doc).filter((widget) => widget.id !== music?.id);
  const badges = profileBadges(doc, stats?.views ?? 0)
    .filter((badge) => ["connected", "maker", "sound", "live", "ten-views", "hundred-views"].includes(badge.id))
    .filter((badge) => badge.current >= badge.goal)
    .slice(0, 3);
  const theme = doc.theme;
  const reduced = theme.effects.reducedMotion || compact;
  const gradient = backgroundBase(theme);
  const usesMediaBackground =
    (theme.backgroundKind === "image" && Boolean(theme.backgroundImageUrl)) ||
    (theme.backgroundKind === "video" && Boolean(theme.backgroundVideoUrl));
  const cardStyle = {
    backgroundColor: theme.templateStyleVersion === 2
      ? `color-mix(in srgb, currentColor ${theme.cardOpacity * 12}%, transparent)`
      : `rgba(255, 255, 255, ${theme.cardOpacity * 0.14})`,
    backdropFilter: !compact && theme.effects.blur > 0 ? `blur(${theme.effects.blur}px)` : undefined,
  };
  const tiltClass = theme.effects.tilt && !reduced ? "profile-tilt" : undefined;

  return (
    <div
      data-template-style={theme.templateStyle}
      data-template-version={theme.templateStyleVersion}
      data-profile-banner={Boolean(doc.bannerUrl) || undefined}
      data-template-cover={Boolean(theme.templateStyle && !doc.bannerUrl && (theme.backgroundKind === "gradient" || theme.backgroundKind === "solid")) || undefined}
      data-compact-profile={compact || undefined}
      data-reduced-motion={reduced ? "true" : undefined}
      className={cn(
        "relative isolate flex min-h-full w-full flex-col overflow-hidden",
        fullPage && "min-h-dvh justify-center",
        fontClass[theme.font],
        palette.shell,
        reduced &&
          "[&_*]:!transition-none [&_*]:!duration-0 motion-reduce:[&_*]:!transition-none",
        className,
      )}
      style={{
        color: theme.textColor,
        backgroundColor: theme.backgroundKind === "solid" ? gradient ?? undefined : undefined,
        backgroundImage: gradient && theme.backgroundKind !== "solid" && theme.backgroundKind !== "animated" ? gradient : undefined,
        "--profile-accent": theme.accent,
      } as React.CSSProperties}
    >
      {/* Background layers: colour, gradient, image or video plus overlay. */}
      {theme.backgroundKind !== "preset" ? (
        <div aria-hidden="true" className="absolute inset-0 -z-20 overflow-hidden">
          {gradient && theme.backgroundKind === "animated" ? (
            <div
              className={cn(
                "absolute inset-0",
                theme.backgroundKind === "animated" && !reduced && "profile-bg-animated",
              )}
              style={{ backgroundImage: gradient }}
            />
          ) : null}

          {theme.backgroundKind === "image" && theme.backgroundImageUrl ? (
            <img
              src={theme.backgroundImageUrl}
              alt=""
              loading="lazy"
              className="absolute inset-0 size-full object-cover"
            />
          ) : null}

          {theme.backgroundKind === "video" && theme.backgroundVideoUrl ? (
            <video
              src={theme.backgroundVideoUrl}
              muted
              loop
              playsInline
              autoPlay={!reduced && interactive}
              preload="metadata"
              tabIndex={-1}
              className="absolute inset-0 size-full object-cover"
            />
          ) : null}

          {usesMediaBackground || gradient ? (
            <div
              className="absolute inset-0"
              style={{ backgroundColor: `rgba(0,0,0,${theme.overlayOpacity})` }}
            />
          ) : null}
        </div>
      ) : null}

      {theme.effects.glow ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-72"
          style={{
            background: `radial-gradient(60% 55% at 50% 0%, ${theme.accent}24, transparent 72%)`,
          }}
        />
      ) : null}

      {theme.effects.grain ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-grain opacity-[0.06]"
        />
      ) : null}

      {theme.effects.particles && !reduced ? (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
          {PARTICLES.map((particle) => (
            <span
              key={`${particle.left}-${particle.top}`}
              className="profile-particle absolute rounded-full"
              style={{
                left: particle.left,
                top: particle.top,
                width: particle.size,
                height: particle.size,
                backgroundColor: theme.accent,
                animationDelay: particle.delay,
              }}
            />
          ))}
        </div>
      ) : null}

      {interactive && theme.effects.cursorGlow ? (
        <CursorGlow accent={theme.accent} />
      ) : null}
      {interactive && !reduced && theme.effects.cursorStyle !== "none" ? (
        <CursorFollower style={theme.effects.cursorStyle} accent={theme.accent} />
      ) : null}

      <div className={cn("profile-template-content relative mx-auto w-full max-w-[26rem] px-5 pb-20", fullPage && "max-w-[32rem] pt-8 sm:pt-12")}>
        {doc.bannerUrl ? (
          <div className={cn("relative -mx-5 h-28 overflow-hidden sm:h-32", fullPage && "rounded-2xl sm:h-44")}>
            <img
              src={doc.bannerUrl}
              alt=""
              loading="lazy"
              className="size-full object-cover"
            />
          </div>
        ) : null}

        <header
          className={cn(
            "profile-template-header relative z-10 flex flex-col items-center text-center",
            doc.bannerUrl ? "-mt-10" : "pt-9",
          )}
        >
          <div className="profile-template-avatar relative z-10 rounded-full border-4 border-current/10 bg-inherit shadow-xl">
            <Avatar doc={doc} palette={palette} />
          </div>

          {fullPage ? <h1 className="profile-template-name mt-4 max-w-full truncate text-[1.65rem] leading-tight font-semibold tracking-[-0.02em]">
            {doc.displayName}
          </h1> : <p className="profile-template-name mt-4 max-w-full truncate text-[1.65rem] leading-tight font-semibold tracking-[-0.02em]">{doc.displayName}</p>}

          {doc.username ? (
            <p className={cn("profile-template-handle font-mono text-[11px]", palette.subtle)}>@{doc.username}</p>
          ) : null}

          {doc.headline ? (
            <p className={cn("mt-2 text-sm", palette.muted)}>{doc.headline}</p>
          ) : null}

          {doc.category || featured ? (
            <div className="mt-3 flex flex-wrap justify-center gap-1.5">
              {doc.category ? (
                <p
                  className={cn(
                    "inline-flex rounded-md border px-2 py-1 font-mono text-[9px] tracking-[0.14em] uppercase",
                    palette.chip,
                  )}
                >
                  {categoryLabel(doc.category)}
                </p>
              ) : null}
              {featured ? (
                <p
                  className="inline-flex rounded-md border px-2 py-1 font-mono text-[9px] tracking-[0.14em] uppercase"
                  style={{
                    borderColor: `${theme.accent}55`,
                    color: theme.accent,
                    backgroundColor: `${theme.accent}14`,
                  }}
                >
                  Featured
                </p>
              ) : null}
            </div>
          ) : null}

          {doc.bio ? (
            <p
              className={cn(
                "profile-template-bio mt-3 max-w-[22rem] text-[13px] leading-relaxed whitespace-pre-line",
                palette.muted,
              )}
            >
              {doc.bio}
            </p>
          ) : null}

          {showMilestones && !compact && badges.length > 0 ? (
            <ul className="mt-3 flex flex-wrap justify-center gap-1.5" aria-label="Profile badges">
              {badges.map((badge) => (
                <li key={badge.id} title={badge.description} className={cn("rounded-full border px-2.5 py-1 font-mono text-[9px]", palette.chip)}>
                  {badge.name}
                </li>
              ))}
            </ul>
          ) : null}

          {socials.length > 0 ? (
            <div
              className={cn("social-layout-" + theme.socialLayout, "mt-4", palette.subtle)}
            >
              <ul
                className={cn(
                  "flex gap-1.5",
                  theme.socialLayout === "grid" && "grid grid-cols-3",
                  theme.socialLayout === "vertical" && "flex-col",
                  theme.socialLayout === "masonry" && "columns-2 gap-2",
                  (theme.socialLayout === "horizontal" || !theme.socialLayout) &&
                    "flex-wrap",
                )}
              >
                {socials.map((social) => {
                  const label = social.label || SOCIAL_LABELS[social.platform] || "Link";

                  return (
                    <li key={social.id}>
                      {interactive ? (
                        <a
                          href={social.url}
                          target="_blank"
                          rel="noreferrer noopener"
                          aria-label={label}
                          title={label}
                          onClick={trackInteractions ? () => trackLinkClick(doc.username, social.platform) : undefined}
                          className={cn(
                            "flex size-8 items-center justify-center rounded-md border transition-colors",
                            palette.social,
                          )}
                        >
                          <SocialPlatformIcon platform={social.platform} className="size-3.5" />
                        </a>
                      ) : (
                        <span
                          title={label}
                          className={cn(
                            "flex size-8 items-center justify-center rounded-md border",
                            palette.social,
                          )}
                        >
                          <SocialPlatformIcon platform={social.platform} className="size-3.5" />
                        </span>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          ) : null}
        </header>

        {sections.length > 0 ? (
          <ProfileContent
            reduced={reduced}
            distance={22}
            stagger={0.07}
            className={cn(
              "profile-template-sections mt-6 gap-2.5",
              theme.layout === "grid"
                ? "grid grid-cols-2"
                : theme.layout === "masonry"
                  ? "columns-2 gap-2.5"
                  : "flex flex-col",
            )}
          >
            {sections.map((section) => (
              <section
                key={section.id}
                className={cn(
                  "profile-template-section profile-interactive-card rounded-xl border px-4 py-3.5",
                  theme.layout === "masonry" ? "mb-2.5 break-inside-avoid" : "block",
                  palette.card,
                  tiltClass,
                )}
                style={cardStyle}
              >
                {section.title ? <h2 className="text-sm font-medium">{section.title}</h2> : null}
                {section.body ? (
                  <p className={cn("mt-1 text-xs leading-relaxed whitespace-pre-line", palette.muted)}>
                    {section.body}
                  </p>
                ) : null}
              </section>
            ))}
          </ProfileContent>
        ) : null}

        {music ? (
          <div
            className={cn(
              "profile-track profile-interactive-card mt-3 flex items-center gap-3 rounded-xl border px-3.5 py-3",
              palette.card,
            )}
            style={cardStyle}
          >
            {compact && !previewTrackSource ? (
              <span className="profile-template-track">♫ <span>{music.config.title} · {music.config.artist}</span></span>
            ) : <MusicPlayer
              config={{
                title: music.config.title || "Music",
                artist: music.config.artist || "Now playing",
                url: previewTrackSource || music.config.url || "",
                coverArt: music.config.coverArt,
              }}
              accent={theme.accent}
              demo={compact ? "compact" : previewTrackSource ? "preview" : undefined}
            />}
          </div>
        ) : null}

        {widgets.length > 0 ? (
          <ProfileContent reduced={reduced} distance={18} stagger={0.06} className="mt-3 flex flex-col gap-2">
            {widgets.map((widget) => {
              const cardClass = cn("profile-interactive-card rounded-xl border px-3.5 py-3", palette.card, tiltClass);

              switch (widget.kind) {
                case "clock":
                  return (
                    <StatCard key={widget.id} widget={widget} palette={palette} icon={Clock}>
                      <LiveClock mode="clock" />
                    </StatCard>
                  );

                case "date":
                  return (
                    <StatCard key={widget.id} widget={widget} palette={palette} icon={Calendar}>
                      <LiveClock mode="date" />
                    </StatCard>
                  );

                case "views":
                  return (
                    <StatCard key={widget.id} widget={widget} palette={palette} icon={Eye}>
                      <span className="font-mono text-sm tabular-nums">
                        {typeof stats?.views === "number" ? stats.views.toLocaleString() : "—"}
                      </span>
                    </StatCard>
                  );

                case "socials":
                  return (
                    <div key={widget.id} className={cardClass}>
                      <p className="text-sm font-medium">{widget.config.title || "Elsewhere"}</p>
                      {socials.length === 0 ? (
                        <p className={cn("mt-1 text-xs", palette.muted)}>No links added yet.</p>
                      ) : (
                        <ul className="mt-2 flex flex-wrap gap-1.5">
                          {socials.map((social) => {
                            const label =
                              social.label || SOCIAL_LABELS[social.platform] || "Link";
                            return (
                              <li key={social.id}>
                                <a
                                  href={social.url}
                                  target="_blank"
                                  rel="noreferrer noopener"
                                  aria-label={label}
                                  title={label}
                                  onClick={() =>
                                    trackLinkClick(doc.username, social.platform)
                                  }
                                  className={cn(
                                    "flex size-7 items-center justify-center rounded-md border",
                                    palette.social,
                                  )}
                                >
                                  <SocialPlatformIcon platform={social.platform} className="size-3" />
                                </a>
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </div>
                  );

                case "gallery": {
                  const images = (widget.config.images ?? "")
                    .split("\n")
                    .filter(Boolean);
                  return (
                    <div key={widget.id} className={cardClass}>
                      <p className="mb-2 flex items-center gap-1.5 text-sm font-medium">
                        <ImageIcon className="size-3.5 opacity-60" aria-hidden="true" />
                        {widget.config.title || "Gallery"}
                      </p>
                      {images.length === 0 ? (
                        <p className={cn("text-xs", palette.muted)}>No images yet.</p>
                      ) : (
                        <div className="grid grid-cols-3 gap-1.5">
                          {images.map((image) => (
                            <img
                              key={image}
                              src={image}
                              alt=""
                              loading="lazy"
                              className="aspect-square w-full rounded-md object-cover"
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  );
                }

                case "skills": {
                  const items = (widget.config.items ?? "")
                    .split(",")
                    .map((item) => item.trim())
                    .filter(Boolean)
                    .slice(0, 12);
                  return (
                    <div key={widget.id} className={cardClass}>
                      <p className="mb-2 flex items-center gap-1.5 text-sm font-medium">
                        <List className="size-3.5 opacity-60" aria-hidden="true" />
                        {widget.config.title || "Skills"}
                      </p>
                      {items.length === 0 ? (
                        <p className={cn("text-xs", palette.muted)}>No skills listed.</p>
                      ) : (
                        <ul className="flex flex-wrap gap-1.5">
                          {items.map((item) => (
                            <li
                              key={item}
                              className={cn("rounded-md border px-2 py-0.5 text-[11px]", palette.chip)}
                            >
                              {item}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  );
                }

                case "projects": {
                  const items = (widget.config.items ?? "")
                    .split("\n")
                    .map((line) => line.trim())
                    .filter(Boolean)
                    .slice(0, 8)
                    .map((line) => {
                      const [title, url] = line.split("|").map((part) => part.trim());
                      return { title, url: url && interactive ? url : "" };
                    });
                  return (
                    <div key={widget.id} className={cardClass}>
                      <p className="mb-1.5 flex items-center gap-1.5 text-sm font-medium">
                        <Folder className="size-3.5 opacity-60" aria-hidden="true" />
                        {widget.config.title || "Projects"}
                      </p>
                      {items.length === 0 ? (
                        <p className={cn("text-xs", palette.muted)}>No projects yet.</p>
                      ) : (
                        <ul className="flex flex-col gap-1">
                          {items.map((item) =>
                            item.url ? (
                              <li key={item.title}>
                                <a
                                  href={item.url}
                                  target="_blank"
                                  rel="noreferrer noopener"
                                  className={cn(
                                    "flex items-center justify-between gap-2 text-xs hover:opacity-80",
                                    palette.muted,
                                  )}
                                >
                                  <span className="truncate">{item.title}</span>
                                  <ArrowUpRight className="size-3 shrink-0" aria-hidden="true" />
                                </a>
                              </li>
                            ) : (
                              <li key={item.title} className={cn("text-xs", palette.muted)}>
                                {item.title}
                              </li>
                            ),
                          )}
                        </ul>
                      )}
                    </div>
                  );
                }

                case "github":
                  return (
                    <div key={widget.id} className={cardClass}>
                      <p className="mb-2 text-sm font-medium">
                        {widget.config.title || "GitHub"}
                      </p>
                      <GithubRepos
                        username={widget.config.username ?? ""}
                        limit={Math.min(6, Math.max(1, Number(widget.config.repos) || 3))}
                      />
                    </div>
                  );

                default:
                  return (
                    <WidgetCard
                      key={widget.id}
                      widget={widget}
                      palette={palette}
                      interactive={interactive}
                    />
                  );
              }
            })}
          </ProfileContent>
        ) : null}

        <p className={cn("profile-template-address mt-7 truncate text-center font-mono text-[9px] tracking-[0.16em] uppercase", palette.subtle)}>
          {siteConfig.profileDomain}{doc.username ? `/${doc.username}` : ""}
        </p>
        {footer ? <div className="mt-6 flex justify-center">{footer}</div> : null}
      </div>
      <Link
        href={siteConfig.url}
        aria-label="Made with AuraBio — visit the homepage"
        className={cn(
          "profile-watermark absolute right-3 bottom-3 z-20 inline-flex items-center gap-2 rounded-full border px-3 py-1.5 font-mono text-[10px] font-semibold tracking-[0.08em] shadow-lg backdrop-blur-md transition-[transform,background-color,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-xl focus-visible:outline-2 focus-visible:outline-offset-2 sm:right-5 sm:bottom-5",
          palette.chip,
        )}
      >
        <span aria-hidden="true" className="size-2 rounded-full bg-current ring-2 ring-current/20" />
        Made with AuraBio <ArrowUpRight aria-hidden="true" className="size-3" />
      </Link>
    </div>
  );
});
