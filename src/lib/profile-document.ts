/**
 * The profile document is the single shape shared by the database layer, the
 * editor, the dashboard preview and the public renderer.
 *
 * This file must stay free of server-only imports: the editor bundles it, and
 * the Node tests import it directly. Everything that comes from a person is
 * treated as untrusted and normalized here. No value is ever evaluated as
 * HTML, CSS or JavaScript; only text, validated URLs and validated hex colours
 * survive.
 */

export const PROFILE_CATEGORIES = [
  "developer",
  "designer",
  "content-creator",
  "gamer",
  "student",
  "photographer",
  "other",
] as const;

export type ProfileCategory = (typeof PROFILE_CATEGORIES)[number];

export const APPEARANCE_LAYOUTS = ["vertical", "grid", "masonry"] as const;
export type AppearanceLayout = (typeof APPEARANCE_LAYOUTS)[number];

export const THEME_PRESETS = ["noir", "paper", "slate"] as const;
export type ThemePreset = (typeof THEME_PRESETS)[number];

export const FONT_CHOICES = ["sans", "serif", "mono"] as const;
export type FontChoice = (typeof FONT_CHOICES)[number];

export const SOCIAL_PLATFORMS = [
  { id: "website", label: "Website" },
  { id: "x", label: "X" },
  { id: "instagram", label: "Instagram" },
  { id: "github", label: "GitHub" },
  { id: "youtube", label: "YouTube" },
  { id: "tiktok", label: "TikTok" },
  { id: "twitch", label: "Twitch" },
  { id: "linkedin", label: "LinkedIn" },
  { id: "discord", label: "Discord" },
  { id: "spotify", label: "Spotify" },
  { id: "email", label: "Email" },
  { id: "telegram", label: "Telegram" },
  { id: "reddit", label: "Reddit" },
  { id: "facebook", label: "Facebook" },
  { id: "pinterest", label: "Pinterest" },
] as const;

export type SocialPlatform = (typeof SOCIAL_PLATFORMS)[number]["id"];

export const SECTION_KINDS = [
  "text",
  "links",
  "gallery",
  "about",
  "projects",
  "skills",
  "github",
  "custom-text",
  "image-gallery",
  "statistics",
] as const;
export type SectionKind = (typeof SECTION_KINDS)[number];

export const WIDGET_KINDS = ["music", "text", "link"] as const;
export type WidgetKind = (typeof WIDGET_KINDS)[number];

export const DEFAULT_ACCENT = "#ffffff";

export type ProfileThemeState = {
  preset: ThemePreset;
  accent: string;
  font: FontChoice;
  background: ThemePreset;
  layout: AppearanceLayout;
  effects: { grain: boolean; glow: boolean; blur: number; reducedMotion: boolean };
  cardOpacity: number;
  textColor: string;
};

export type ProfileSocialLink = {
  id: string;
  platform: SocialPlatform;
  url: string;
  label: string;
  position: number;
  visible: boolean;
};

export type ProfileSection = {
  id: string;
  kind: SectionKind;
  title: string;
  body: string;
  position: number;
  visible: boolean;
};

export type ProfileWidget = {
  id: string;
  kind: WidgetKind;
  position: number;
  enabled: boolean;
  config: Record<string, string>;
};

export type ProfileDocument = {
  username: string;
  displayName: string;
  headline: string;
  bio: string;
  category: ProfileCategory | "";
  avatarUrl: string;
  bannerUrl: string;
  isVisible: boolean;
  isPublished: boolean;
  theme: ProfileThemeState;
  socials: ProfileSocialLink[];
  sections: ProfileSection[];
  widgets: ProfileWidget[];
};

export const MAX_SOCIALS = 12;
export const MAX_SECTIONS = 12;
export const MAX_WIDGETS = 8;

export function createEmptyProfileDocument(): ProfileDocument {
  return {
    username: "",
    displayName: "New member",
    headline: "",
    bio: "",
    category: "",
    avatarUrl: "",
    bannerUrl: "",
    isVisible: true,
    isPublished: false,
    theme: {
      preset: "noir",
      accent: DEFAULT_ACCENT,
      font: "sans",
      background: "noir",
      layout: "vertical",
      effects: { grain: false, glow: true, blur: 0, reducedMotion: false },
      cardOpacity: 0.8,
      textColor: "#ffffff",
    },
    socials: [],
    sections: [],
    widgets: [],
  };
}

function asRecord(value: unknown): Record<string, unknown> {
  return typeof value === "object" && value !== null
    ? (value as Record<string, unknown>)
    : {};
}

function asString(value: unknown, max = 240): string {
  if (typeof value !== "string") return "";
  return value
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "")
    .trim()
    .slice(0, max);
}

function asBoolean(value: unknown, fallback: boolean): boolean {
  return typeof value === "boolean" ? value : fallback;
}

function asIndex(value: unknown): number {
  const number = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(number)) return 0;
  return Math.max(0, Math.min(99, Math.trunc(number)));
}

function asNumber(value: unknown, fallback: number): number {
  const number = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(number)) return fallback;
  return number;
}

export function isProfileCategory(value: string): value is ProfileCategory {
  return (PROFILE_CATEGORIES as readonly string[]).includes(value);
}

export function isThemePreset(value: string): value is ThemePreset {
  return (THEME_PRESETS as readonly string[]).includes(value);
}

export function isFontChoice(value: string): value is FontChoice {
  return (FONT_CHOICES as readonly string[]).includes(value);
}

export function isSocialPlatform(value: string): value is SocialPlatform {
  return SOCIAL_PLATFORMS.some((platform) => platform.id === value);
}

export function isSectionKind(value: string): value is SectionKind {
  return (SECTION_KINDS as readonly string[]).includes(value);
}

export function isWidgetKind(value: string): value is WidgetKind {
  return (WIDGET_KINDS as readonly string[]).includes(value);
}

export function isAppearanceLayout(value: string): value is AppearanceLayout {
  return (APPEARANCE_LAYOUTS as readonly string[]).includes(value);
}

/** Only 6-digit hex colours reach inline styles. */
export function sanitizeAccent(value: unknown): string {
  const raw = asString(value, 7);
  return /^#[0-9a-fA-F]{6}$/.test(raw) ? raw.toLowerCase() : DEFAULT_ACCENT;
}

/** Uploaded assets are served from this origin; external links must be http(s). */
export function sanitizeImageUrl(value: unknown): string {
  const raw = asString(value, 500);
  if (!raw) return "";
  if (raw.startsWith("/") && !raw.startsWith("//")) return raw;
  return sanitizeExternalUrl(raw);
}

export function sanitizeExternalUrl(value: unknown): string {
  const raw = asString(value, 500);
  if (!raw) return "";

  try {
    const url = new URL(raw);
    if (url.protocol === "http:" || url.protocol === "https:") {
      return url.toString();
    }
    if (url.protocol === "mailto:" && url.pathname.includes("@")) {
      return url.toString();
    }
  } catch {
    return "";
  }

  return "";
}

function normalizeSocial(value: unknown, index: number): ProfileSocialLink | null {
  const record = asRecord(value);
  const platform = asString(record.platform, 24);
  if (!isSocialPlatform(platform)) return null;

  const url = sanitizeExternalUrl(record.url);
  if (!url) return null;

  return {
    id: asString(record.id, 64) || `social-${index}`,
    platform,
    url,
    label: asString(record.label, 40),
    position: asIndex(record.position ?? index),
    visible: asBoolean(record.visible, true),
  };
}

function normalizeSection(value: unknown, index: number): ProfileSection | null {
  const record = asRecord(value);
  const kind = asString(record.kind, 16);
  if (!isSectionKind(kind)) return null;

  const title = asString(record.title, 80);
  const body = asString(record.body, 1200);
  if (!title && !body) return null;

  return {
    id: asString(record.id, 64) || `section-${index}`,
    kind,
    title,
    body,
    position: asIndex(record.position ?? index),
    visible: asBoolean(record.visible, true),
  };
}

function normalizeWidget(value: unknown, index: number): ProfileWidget | null {
  const record = asRecord(value);
  const kind = asString(record.kind, 16);
  if (!isWidgetKind(kind)) return null;

  const rawConfig = asRecord(record.config);
  const config: Record<string, string> = {};
  for (const [key, entry] of Object.entries(rawConfig)) {
    if (key.length > 24 || config[key] !== undefined) continue;
    if (typeof entry !== "string") continue;
    config[key] = asString(entry, 300);
  }

  if (kind === "music" && config.url) {
    config.url = sanitizeExternalUrl(config.url);
  }

  return {
    id: asString(record.id, 64) || `widget-${index}`,
    kind,
    position: asIndex(record.position ?? index),
    enabled: asBoolean(record.enabled, true),
    config,
  };
}

function byPosition<T extends { position: number }>(list: T[]): T[] {
  return [...list].sort((a, b) => a.position - b.position);
}

/**
 * Coerces any persisted or browser-supplied shape into a complete document.
 * Missing, unknown or unsafe values fall back to safe defaults instead of
 * throwing, so the renderer always has something valid to draw.
 */
export function normalizeProfileDocument(input: unknown): ProfileDocument {
  const record = asRecord(input);
  const themeRecord = asRecord(record.theme);
  const effectsRecord = asRecord(themeRecord.effects);
  const preset = asString(themeRecord.preset, 16);
  const background = asString(themeRecord.background, 16);
  const font = asString(themeRecord.font, 16);
  const layout = asString(themeRecord.layout, 16);
  const textColor = asString(themeRecord.textColor, 16);
  const category = asString(record.category, 32);

  const socials = (Array.isArray(record.socials) ? record.socials : [])
    .map(normalizeSocial)
    .filter((item): item is ProfileSocialLink => item !== null)
    .slice(0, MAX_SOCIALS);

  const sections = (Array.isArray(record.sections) ? record.sections : [])
    .map(normalizeSection)
    .filter((item): item is ProfileSection => item !== null)
    .slice(0, MAX_SECTIONS);

  const widgets = (Array.isArray(record.widgets) ? record.widgets : [])
    .map(normalizeWidget)
    .filter((item): item is ProfileWidget => item !== null)
    .slice(0, MAX_WIDGETS);

  return {
    username: asString(record.username, 20).toLowerCase(),
    displayName: asString(record.displayName, 60) || "New member",
    headline: asString(record.headline, 80),
    bio: asString(record.bio, 280),
    category: isProfileCategory(category) ? category : "",
    avatarUrl: sanitizeImageUrl(record.avatarUrl),
    bannerUrl: sanitizeImageUrl(record.bannerUrl),
    isVisible: asBoolean(record.isVisible, true),
    isPublished: asBoolean(record.isPublished, false),
    theme: {
      preset: isThemePreset(preset) ? preset : "noir",
      accent: sanitizeAccent(themeRecord.accent),
      font: isFontChoice(font) ? font : "sans",
      background: isThemePreset(background) ? background : "noir",
      layout: isAppearanceLayout(layout) ? layout : "vertical",
      textColor: asString(textColor, 16) || "#ffffff",
      cardOpacity: asNumber(themeRecord.cardOpacity, 0.8),
      effects: {
        grain: asBoolean(effectsRecord.grain, false),
        glow: asBoolean(effectsRecord.glow, true),
        blur: asNumber(effectsRecord.blur, 0),
        reducedMotion: asBoolean(effectsRecord.reducedMotion, false),
      },
    },
    socials: byPosition(socials).map((social, index) => ({
      ...social,
      position: index,
    })),
    sections: byPosition(sections).map((section, index) => ({
      ...section,
      position: index,
    })),
    widgets: byPosition(widgets).map((widget, index) => ({
      ...widget,
      position: index,
    })),
  };
}

export function visibleSocials(doc: ProfileDocument): ProfileSocialLink[] {
  return doc.socials.filter((social) => social.visible);
}

export function visibleSections(doc: ProfileDocument): ProfileSection[] {
  return [...doc.sections]
    .filter((section) => section.visible)
    .sort((a, b) => a.position - b.position);
}

export function enabledWidgets(doc: ProfileDocument): ProfileWidget[] {
  return [...doc.widgets]
    .filter((widget) => widget.enabled)
    .sort((a, b) => a.position - b.position);
}

export function getMusicWidget(doc: ProfileDocument): ProfileWidget | null {
  return (
    enabledWidgets(doc).find(
      (widget) => widget.kind === "music" && Boolean(widget.config.title),
    ) ?? null
  );
}

export function categoryLabel(category: ProfileCategory | ""): string {
  if (!category) return "";
  return category.replace(/-/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

/** Moves one list entry, returning a new array and clamped indices. */
export function moveItem<T>(list: T[], from: number, to: number): T[] {
  if (from === to) return list;
  const next = [...list];
  if (from < 0 || from >= next.length) return next;
  const target = Math.max(0, Math.min(next.length - 1, to));
  const [item] = next.splice(from, 1);
  next.splice(target, 0, item);
  return next;
}

/** Re-numbers positions after an add, delete or reorder. */
export function withPositions<T extends { position: number }>(list: T[]): T[] {
  return list.map((item, index) => ({ ...item, position: index }));
}
