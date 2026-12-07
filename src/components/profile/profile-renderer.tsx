"use client";

import { memo } from "react";
import {
  ArrowUpRight,
  Globe,
  Link2,
  Mail,
  MessageCircle,
  Music2,
  type LucideIcon,
} from "lucide-react";

import { siteConfig } from "@/config/site";
import {
  categoryLabel,
  enabledWidgets,
  getMusicWidget,
  normalizeProfileDocument,
  visibleSections,
  visibleSocials,
  type ProfileDocument,
  type ProfileWidget,
} from "@/lib/profile-document";
import { cn } from "@/lib/utils";
import { MusicPlayer } from "@/components/profile/music-player";

const SOCIAL_ICONS: Record<string, LucideIcon> = {
  website: Globe,
  x: Link2,
  instagram: Link2,
  github: Link2,
  youtube: Link2,
  tiktok: Music2,
  twitch: Link2,
  linkedin: Link2,
  discord: MessageCircle,
  spotify: Music2,
  email: Mail,
};

const SOCIAL_LABELS: Record<string, string> = {
  website: "Website",
  x: "X",
  instagram: "Instagram",
  github: "GitHub",
  youtube: "YouTube",
  tiktok: "TikTok",
  twitch: "Twitch",
  linkedin: "LinkedIn",
  discord: "Discord",
  spotify: "Spotify",
  email: "Email",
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

function Avatar({
  doc,
  palette,
}: {
  doc: ProfileDocument;
  palette: (typeof palettes)[keyof typeof palettes];
}) {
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
  palette: (typeof palettes)[keyof typeof palettes];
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

export const ProfileRenderer = memo(function ProfileRenderer({
  document,
  interactive = true,
  className,
}: {
  document: ProfileDocument;
  interactive?: boolean;
  className?: string;
}) {
  const doc = normalizeProfileDocument(document);
  const palette = palettes[doc.theme.background];
  const socials = visibleSocials(doc);
  const sections = visibleSections(doc);
  const music = getMusicWidget(doc);
  const widgets = enabledWidgets(doc).filter((widget) => widget.id !== music?.id);
  const theme = doc.theme;
  const cardStyle = {
    backgroundColor: `rgba(255, 255, 255, ${theme.cardOpacity * 0.14})`,
    backdropFilter: theme.effects.blur > 0 ? `blur(${theme.effects.blur}px)` : undefined,
  };

  return (
    <div
      data-reduced-motion={theme.effects.reducedMotion ? "true" : undefined}
      className={cn(
        "relative isolate flex min-h-full w-full flex-col overflow-hidden",
        fontClass[theme.font],
        palette.shell,
        theme.effects.reducedMotion &&
          "[&_*]:!transition-none [&_*]:!duration-0 motion-reduce:[&_*]:!transition-none",
        className,
      )}
      style={theme.textColor ? { color: theme.textColor } : undefined}
    >
      {doc.theme.effects.glow ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-72"
          style={{
            background: `radial-gradient(60% 55% at 50% 0%, ${doc.theme.accent}24, transparent 72%)`,
          }}
        />
      ) : null}

      {doc.theme.effects.grain ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-grain opacity-[0.06]"
        />
      ) : null}

      <div className="mx-auto w-full max-w-[26rem] px-5 pb-10">
        {doc.bannerUrl ? (
          <div className="relative -mx-5 h-28 overflow-hidden sm:h-32">
            <img
              src={doc.bannerUrl}
              alt=""
              loading="lazy"
              className="size-full object-cover opacity-80"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0"
              style={{
                background: `linear-gradient(to bottom, transparent 20%, ${doc.theme.background === "paper" ? "#f2efe7" : doc.theme.background === "slate" ? "#101318" : "#070708"} 100%)`,
              }}
            />
          </div>
        ) : null}

        <header
          className={cn(
            "flex flex-col items-center text-center",
            doc.bannerUrl ? "-mt-10" : "pt-9",
          )}
        >
          <Avatar doc={doc} palette={palette} />

          <h1 className="mt-4 max-w-full truncate text-[1.65rem] leading-tight font-semibold tracking-[-0.02em]">
            {doc.displayName}
          </h1>

          {doc.username ? (
            <p className={cn("font-mono text-[11px]", palette.subtle)}>
              @{doc.username}
            </p>
          ) : null}

          {doc.headline ? (
            <p className={cn("mt-2 text-sm", palette.muted)}>{doc.headline}</p>
          ) : null}

          {doc.category ? (
            <p
              className={cn(
                "mt-3 inline-flex rounded-md border px-2 py-1 font-mono text-[9px] tracking-[0.14em] uppercase",
                palette.chip,
              )}
            >
              {categoryLabel(doc.category)}
            </p>
          ) : null}

          {doc.bio ? (
            <p
              className={cn(
                "mt-3 max-w-[22rem] text-[13px] leading-relaxed whitespace-pre-line",
                palette.muted,
              )}
            >
              {doc.bio}
            </p>
          ) : null}

          {socials.length > 0 ? (
            <div
              className={cn(
                "social-layout-" + doc.theme.socialLayout,
                "mt-4",
                palette.subtle,
              )}
            >
              <ul
                className={cn(
                  "flex gap-1.5",
                  doc.theme.socialLayout === "grid" && "grid grid-cols-3",
                  doc.theme.socialLayout === "vertical" && "flex-col",
                  doc.theme.socialLayout === "masonry" && "columns-2 gap-2",
                  (doc.theme.socialLayout === "horizontal" || !doc.theme.socialLayout) && "flex-wrap",
                )}
              >
                {socials.map((social) => {
                  const Icon = SOCIAL_ICONS[social.platform] ?? Link2;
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
                          className={cn(
                            "flex size-8 items-center justify-center rounded-md border transition-colors",
                            palette.social,
                          )}
                        >
                          <Icon className="size-3.5" aria-hidden="true" />
                        </a>
                      ) : (
                        <span
                          title={label}
                          className={cn("flex size-8 items-center justify-center rounded-md border", palette.social)}
                        >
                          <Icon className="size-3.5" aria-hidden="true" />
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
          <div
            className={cn(
              "mt-6 gap-2.5",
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
                  "rounded-xl border px-4 py-3.5",
                  theme.layout === "masonry" ? "mb-2.5 break-inside-avoid" : "block",
                  palette.card,
                )}
                style={cardStyle}
              >
                {section.title ? (
                  <h2 className="text-sm font-medium">{section.title}</h2>
                ) : null}
                {section.body ? (
                  <p
                    className={cn("mt-1 text-xs leading-relaxed whitespace-pre-line", palette.muted)}
                  >
                    {section.body}
                  </p>
                ) : null}
              </section>
            ))}
          </div>
        ) : null}

        {music ? (
          <div
            className={cn("mt-3 flex items-center gap-3 rounded-xl border px-3.5 py-3", palette.card)}
            style={cardStyle}
          >
            <MusicPlayer
              config={{
                title: music.config.title || "Music",
                artist: music.config.artist || "Now playing",
                url: music.config.url || "",
                coverArt: music.config.coverArt,
              }}
              accent={theme.accent}
            />
          </div>
        ) : null}

        {widgets.length > 0 ? (
          <div className="mt-3 flex flex-col gap-2">
            {widgets.map((widget) => (
              <WidgetCard
                key={widget.id}
                widget={widget}
                palette={palette}
                interactive={interactive}
              />
            ))}
          </div>
        ) : null}

        <p
          className={cn(
            "mt-7 truncate text-center font-mono text-[9px] tracking-[0.16em] uppercase",
            palette.subtle,
          )}
        >
          {siteConfig.profileDomain}
          {doc.username ? `/${doc.username}` : ""}
        </p>
      </div>
    </div>
  );
});