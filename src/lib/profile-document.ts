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
export const TEMPLATE_PRESETS = [
  "minimal-dark",
  "neon-cyber",
  "developer",
  "creative-designer",
  "content-creator",
  "gaming",
  "glass-profile",
  "elegant-minimal",
  "void-bloom",
  "solar-flare",
  "chrome-orbit",
  "electric-storm",
  "summit",
  "backstage",
  "canyon",
] as const;
export type TemplatePreset = (typeof TEMPLATE_PRESETS)[number];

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

export const WIDGET_KINDS = [
  "music",
  "text",
  "link",
  "clock",
  "date",
  "views",
  "socials",
  "gallery",
  "skills",
  "projects",
  "github",
] as const;
export type WidgetKind = (typeof WIDGET_KINDS)[number];

export const WIDGET_LABELS: Record<WidgetKind, string> = {
  music: "Music player",
  text: "Text card",
  link: "Link card",
  clock: "Live clock",
  date: "Local date",
  views: "Profile views",
  socials: "Social links",
  gallery: "Image gallery",
  skills: "Skills display",
  projects: "Project showcase",
  github: "GitHub repositories",
};

export const BACKGROUND_KINDS = [
  "preset",
  "solid",
  "gradient",
  "image",
  "video",
  "animated",
] as const;
export type BackgroundKind = (typeof BACKGROUND_KINDS)[number];

export const MAX_GALLERY_IMAGES = 6;
export const TEMPLATE_KINDS = [
  "minimal-dark",
  "neon-cyber",
  "developer",
  "creative-designer",
  "content-creator",
  "gaming",
  "glass-profile",
  "elegant-minimal",
] as const;
export type TemplateKind = (typeof TEMPLATE_KINDS)[number];

export const DEFAULT_ACCENT = "#ffffff";

export type ThemeEffects = {
  grain: boolean;
  glow: boolean;
  blur: number;
  reducedMotion: boolean;
  particles: boolean;
  tilt: boolean;
  cursorGlow: boolean;
  cursorStyle: "none" | "dot" | "snowball" | "pixel";
};

export type ProfileThemeState = {
  templateStyle?: TemplatePreset;
  templateStyleVersion?: 2;
  preset: ThemePreset;
  accent: string;
  font: FontChoice;
  background: ThemePreset;
  backgroundKind: BackgroundKind;
  backgroundColor: string;
  gradientFrom: string;
  gradientTo: string;
  backgroundImageUrl: string;
  backgroundVideoUrl: string;
  overlayOpacity: number;
  layout: AppearanceLayout;
  socialLayout: SocialDisplayLayout;
  effects: ThemeEffects;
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

export const TEMPLATE_AUDIENCES = ["Creator", "Developer", "Artist", "Gamer", "Minimal"] as const;
export type TemplateAudience = (typeof TEMPLATE_AUDIENCES)[number];

export type TemplateDefinition = {
  audience: TemplateAudience;
  id: TemplatePreset;
  name: string;
  description: string;
  design: Partial<Omit<ProfileThemeState, "effects" | "templateStyle" | "templateStyleVersion">>;
  theme: Partial<Omit<ProfileThemeState, "effects">> & {
    effects?: Partial<ThemeEffects>;
  };
};

export const PROFILE_TEMPLATES: TemplateDefinition[] = [
  {
    id: "void-bloom", name: "Nova", audience: "Creator",
    description: "Offset portrait, plum tones and a layout made for releases.",
    design: { backgroundColor: "#211c27", gradientFrom: "#34263c", gradientTo: "#19171f", accent: "#d2b9e8", cardOpacity: .65 },
    theme: {
      templateStyle: "void-bloom", preset: "noir", background: "noir", backgroundKind: "gradient",
      backgroundColor: "#141020", gradientFrom: "#141020", gradientTo: "#3a244d", overlayOpacity: 0,
      accent: "#d6baf4", textColor: "#fcf5ff", font: "sans", layout: "vertical", socialLayout: "horizontal",
      cardOpacity: 0.72, effects: { grain: true, glow: false },
    },
  },
  {
    id: "solar-flare", name: "Ember", audience: "Artist",
    description: "Warm film tones and generous serif type for creative work.",
    design: { backgroundColor: "#312019", gradientFrom: "#653921", gradientTo: "#231815", accent: "#e8ad87", layout: "vertical", cardOpacity: .55 },
    theme: {
      templateStyle: "solar-flare", preset: "noir", background: "noir", backgroundKind: "gradient",
      backgroundColor: "#251711", gradientFrom: "#251711", gradientTo: "#573523", overlayOpacity: 0,
      accent: "#edb38a", textColor: "#fff3e7", font: "serif", layout: "masonry", socialLayout: "horizontal",
      cardOpacity: 0.72, effects: { grain: true, glow: false },
    },
  },
  {
    id: "chrome-orbit", name: "Horizon", audience: "Artist",
    description: "A photographic masthead and a cool, airy portfolio grid.",
    design: { preset: "paper", background: "paper", backgroundColor: "#e9eef2", gradientFrom: "#eff3f5", gradientTo: "#d8e2e8", textColor: "#22303a", accent: "#46627a", cardOpacity: .65 },
    theme: {
      templateStyle: "chrome-orbit", preset: "slate", background: "slate", backgroundKind: "gradient",
      backgroundColor: "#1c2730", gradientFrom: "#1c2730", gradientTo: "#384952", overlayOpacity: 0,
      accent: "#bad3e4", textColor: "#f4f8fa", font: "sans", layout: "grid", socialLayout: "horizontal",
      cardOpacity: 0.72, effects: { grain: false, glow: false },
    },
  },
  {
    id: "electric-storm", name: "Pulse", audience: "Gamer",
    description: "Angular streaming links with a controlled acid-green accent.",
    design: { backgroundKind: "solid", backgroundColor: "#141811", accent: "#d1e98c", font: "sans" },
    theme: {
      templateStyle: "electric-storm", preset: "noir", background: "noir", backgroundKind: "gradient",
      backgroundColor: "#11150e", gradientFrom: "#11150e", gradientTo: "#252c1c", overlayOpacity: 0,
      accent: "#d4f483", textColor: "#f6fbe9", font: "mono", layout: "vertical", socialLayout: "grid",
      cardOpacity: 0.72, effects: { grain: false, glow: false },
    },
  },
  {
    id: "minimal-dark", name: "Mono", audience: "Minimal",
    description: "Black and white with the precision of a Swiss grid.",
    design: { backgroundColor: "#111111", textColor: "#ffffff", socialLayout: "horizontal", cardOpacity: 0 },
    theme: {
      templateStyle: "minimal-dark", preset: "noir", background: "noir", backgroundKind: "solid",
      backgroundColor: "#141414", gradientFrom: "#141414", gradientTo: "#141414", overlayOpacity: 0,
      accent: "#f1f1f1", textColor: "#f8f8f8", font: "sans", layout: "vertical", socialLayout: "vertical",
      cardOpacity: 0.72, effects: { grain: false, glow: false },
    },
  },
  {
    id: "neon-cyber", name: "Astra", audience: "Creator",
    description: "Fine orbital lines and muted violet on midnight navy.",
    design: { gradientFrom: "#15192d", gradientTo: "#222139", accent: "#c8b8e9", font: "sans" },
    theme: {
      templateStyle: "neon-cyber", preset: "slate", background: "slate", backgroundKind: "gradient",
      backgroundColor: "#13182a", gradientFrom: "#13182a", gradientTo: "#27223d", overlayOpacity: 0,
      accent: "#c5b5ef", textColor: "#f1ebff", font: "mono", layout: "grid", socialLayout: "horizontal",
      cardOpacity: 0.72, effects: { grain: false, glow: false },
    },
  },
  {
    id: "developer", name: "Vertex", audience: "Developer",
    description: "A structured project index in graphite and muted teal.",
    design: { gradientFrom: "#1a2324", gradientTo: "#243435", accent: "#9bc2b8", font: "sans", layout: "grid", socialLayout: "horizontal" },
    theme: {
      templateStyle: "developer", preset: "slate", background: "slate", backgroundKind: "gradient",
      backgroundColor: "#172422", gradientFrom: "#172422", gradientTo: "#263532", overlayOpacity: 0,
      accent: "#9cd5c2", textColor: "#eaf6f2", font: "mono", layout: "vertical", socialLayout: "vertical",
      cardOpacity: 0.72, effects: { grain: false, glow: false },
    },
  },
  {
    id: "creative-designer", name: "Sand", audience: "Artist",
    description: "Soft paper tones, open spacing and warm serif typography.",
    design: { gradientFrom: "#f5ecde", gradientTo: "#e8d8c5", accent: "#815f48", textColor: "#392d25", layout: "vertical" },
    theme: {
      templateStyle: "creative-designer", preset: "paper", background: "paper", backgroundKind: "gradient",
      backgroundColor: "#f4e9da", gradientFrom: "#f4e9da", gradientTo: "#e5d1bd", overlayOpacity: 0,
      accent: "#805c42", textColor: "#30231d", font: "serif", layout: "masonry", socialLayout: "horizontal",
      cardOpacity: 0.88, effects: { grain: true, glow: false },
    },
  },
  {
    id: "content-creator", name: "Noir", audience: "Creator",
    description: "A dramatic fashion masthead in burgundy and warm ivory.",
    design: { gradientFrom: "#3d222b", gradientTo: "#171418", accent: "#d7a6ad", textColor: "#fff2e9", cardOpacity: .5 },
    theme: {
      templateStyle: "content-creator", preset: "noir", background: "noir", backgroundKind: "gradient",
      backgroundColor: "#24161c", gradientFrom: "#24161c", gradientTo: "#4c2531", overlayOpacity: 0,
      accent: "#e2abb7", textColor: "#fff0ed", font: "serif", layout: "vertical", socialLayout: "horizontal",
      cardOpacity: 0.72, effects: { grain: true, glow: false },
    },
  },
  {
    id: "gaming", name: "Echo", audience: "Gamer",
    description: "Botanical detail, soft cream and a relaxed forest-green layout.",
    design: { gradientFrom: "#283c30", gradientTo: "#1b2a23", accent: "#c1cfab", font: "serif", layout: "vertical", socialLayout: "horizontal" },
    theme: {
      templateStyle: "gaming", preset: "noir", background: "noir", backgroundKind: "gradient",
      backgroundColor: "#15251b", gradientFrom: "#15251b", gradientTo: "#344b32", overlayOpacity: 0,
      accent: "#bfd5a4", textColor: "#f0f6e7", font: "sans", layout: "grid", socialLayout: "grid",
      cardOpacity: 0.72, effects: { grain: true, glow: false },
    },
  },
  {
    id: "glass-profile", name: "Slate", audience: "Developer",
    description: "A crisp architectural grid in charcoal and cool gray.",
    design: { gradientFrom: "#28333e", gradientTo: "#1b232d", accent: "#cfdae4", cardOpacity: .6 },
    theme: {
      templateStyle: "glass-profile", preset: "slate", background: "slate", backgroundKind: "gradient",
      backgroundColor: "#222932", gradientFrom: "#222932", gradientTo: "#444e5d", overlayOpacity: 0,
      accent: "#cbd5eb", textColor: "#f2f5fc", font: "sans", layout: "grid", socialLayout: "horizontal",
      cardOpacity: 0.72, effects: { grain: false, glow: false },
    },
  },
  {
    id: "elegant-minimal", name: "Paper", audience: "Minimal",
    description: "Warm paper, black ink and the rhythm of a small magazine.",
    design: { backgroundKind: "solid", backgroundColor: "#f4efe4", textColor: "#29261f", accent: "#65503f", socialLayout: "horizontal", cardOpacity: 0 },
    theme: {
      templateStyle: "elegant-minimal", preset: "paper", background: "paper", backgroundKind: "gradient",
      backgroundColor: "#f9f2e8", gradientFrom: "#f9f2e8", gradientTo: "#eee3d3", overlayOpacity: 0,
      accent: "#70563c", textColor: "#2b241d", font: "serif", layout: "vertical", socialLayout: "vertical",
      cardOpacity: 0.88, effects: { grain: true, glow: false },
    },
  },
  {
    id: "summit", name: "Summit", audience: "Developer",
    description: "A mountain skyline, a circular portrait and room for your projects.",
    design: { backgroundColor: "#f8f8df", textColor: "#141710", accent: "#387c2a" },
    theme: {
      templateStyle: "summit", preset: "paper", background: "paper", backgroundKind: "solid",
      font: "sans", layout: "vertical", socialLayout: "horizontal", cardOpacity: .85, overlayOpacity: 0,
    },
  },
  {
    id: "backstage", name: "Backstage", audience: "Creator",
    description: "A red stage portrait and deep green links for releases and shows.",
    design: { backgroundColor: "#0c1d10", textColor: "#fffaf0", accent: "#ffc18d" },
    theme: {
      templateStyle: "backstage", preset: "noir", background: "noir", backgroundKind: "solid",
      font: "sans", layout: "vertical", socialLayout: "horizontal", cardOpacity: .74, overlayOpacity: 0,
    },
  },
  {
    id: "canyon", name: "Canyon", audience: "Artist",
    description: "Desert rock, warm paper and a quiet frame for your portfolio.",
    design: { backgroundColor: "#fff4de", textColor: "#332617", accent: "#96461e" },
    theme: {
      templateStyle: "canyon", preset: "paper", background: "paper", backgroundKind: "solid",
      font: "sans", layout: "vertical", socialLayout: "horizontal", cardOpacity: .8, overlayOpacity: 0,
    },
  },
];

export const MAX_SOCIALS = 12;
export const MAX_SECTIONS = 12;
export const MAX_WIDGETS = 8;

export const DEFAULT_THEME: ProfileThemeState = {
  preset: "noir",
  accent: DEFAULT_ACCENT,
  font: "sans",
  background: "noir",
  backgroundKind: "preset",
  backgroundColor: "#070708",
  gradientFrom: "#0b0b12",
  gradientTo: "#1a1030",
  backgroundImageUrl: "",
  backgroundVideoUrl: "",
  overlayOpacity: 0.35,
  layout: "vertical",
  effects: {
    grain: false,
    glow: true,
    blur: 0,
    reducedMotion: false,
    particles: false,
    tilt: false,
    cursorGlow: false,
    cursorStyle: "none",
  },
  cardOpacity: 0.8,
  textColor: "#ffffff",
  socialLayout: "horizontal",
};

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
      ...DEFAULT_THEME,
      effects: { ...DEFAULT_THEME.effects },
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

/** Six-digit hex only; anything else keeps the caller's default. */
function hexOr(value: unknown, fallback: string): string {
  const raw = asString(value, 7);
  return /^#[0-9a-fA-F]{6}$/.test(raw) ? raw.toLowerCase() : fallback;
}

function clamped(value: unknown, fallback: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, asNumber(value, fallback)));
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

export function isBackgroundKind(value: string): value is BackgroundKind {
  return (BACKGROUND_KINDS as readonly string[]).includes(value);
}

export function isAppearanceLayout(value: string): value is AppearanceLayout {
  return (APPEARANCE_LAYOUTS as readonly string[]).includes(value);
}

export function isSocialDisplayLayout(value: string): value is SocialDisplayLayout {
  return (SOCIAL_DISPLAY_LAYOUTS as readonly string[]).includes(value);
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

/**
 * Audio and video may be an uploaded asset (`/api/media/...`) or an external
 * http(s) source. Other local paths are rejected so a track cannot point at an
 * API route.
 */
export function sanitizeMediaUrl(value: unknown): string {
  const raw = asString(value, 500);
  if (!raw) return "";
  if (raw.startsWith("/api/media/")) return raw;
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
    config[key] = asString(entry, 1200);
  }

  if (kind === "music" && config.url) {
    // Uploaded tracks live behind /api/media; a listen link stays http(s).
    config.url = sanitizeMediaUrl(config.url);
  }
  if (kind === "link" && config.url) {
    config.url = sanitizeExternalUrl(config.url);
  }
  if (kind === "music" && config.coverArt) {
    config.coverArt = sanitizeImageUrl(config.coverArt);
  }

  if (kind === "gallery" && config.images) {
    config.images = config.images
      .split(/\r?\n/)
      .map((line) => sanitizeImageUrl(line))
      .filter(Boolean)
      .slice(0, MAX_GALLERY_IMAGES)
      .join("\n");
  }

  if (kind === "github" && config.username) {
    config.username = config.username.replace(/[^a-zA-Z0-9-]/g, "").slice(0, 39);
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
  const templateStyle = TEMPLATE_PRESETS.find((id) => id === themeRecord.templateStyle);
  const templateStyleVersion = templateStyle && themeRecord.templateStyleVersion === 2 ? 2 : undefined;
  const effectsRecord = asRecord(themeRecord.effects);
  // Background and effect settings are persisted together in the effects JSON
  // column, but accepted from either place so older documents still load.
  const backgroundSource = { ...effectsRecord, ...themeRecord };
  const preset = asString(themeRecord.preset, 16);
  const background = asString(themeRecord.background, 16);
  const font = asString(themeRecord.font, 16);
  const layout = asString(themeRecord.layout, 16);
  const socialLayout = asString(themeRecord.socialLayout, 16);
  const textColor = asString(themeRecord.textColor, 16);
  const backgroundKind = asString(backgroundSource.backgroundKind, 16);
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
      ...(templateStyle ? { templateStyle } : {}),
      ...(templateStyleVersion ? { templateStyleVersion } : {}),
      preset: isThemePreset(preset) ? preset : "noir",
      accent: sanitizeAccent(themeRecord.accent),
      font: isFontChoice(font) ? font : "sans",
      background: isThemePreset(background) ? background : "noir",
      backgroundKind: isBackgroundKind(backgroundKind) ? backgroundKind : "preset",
      backgroundColor: hexOr(backgroundSource.backgroundColor, "#070708"),
      gradientFrom: hexOr(backgroundSource.gradientFrom, "#0b0b12"),
      gradientTo: hexOr(backgroundSource.gradientTo, "#1a1030"),
      backgroundImageUrl: sanitizeImageUrl(backgroundSource.backgroundImageUrl),
      backgroundVideoUrl: sanitizeMediaUrl(backgroundSource.backgroundVideoUrl),
      overlayOpacity: clamped(backgroundSource.overlayOpacity, 0.35, 0, 0.9),
      layout: isAppearanceLayout(layout) ? layout : "vertical",
      socialLayout: isSocialDisplayLayout(socialLayout) ? socialLayout : "horizontal",
      textColor: asString(textColor, 16) || "#ffffff",
      cardOpacity: clamped(themeRecord.cardOpacity, 0.8, 0, 1),
      effects: {
        grain: asBoolean(effectsRecord.grain, false),
        glow: asBoolean(effectsRecord.glow, true),
        blur: clamped(effectsRecord.blur, 0, 0, 24),
        reducedMotion: asBoolean(effectsRecord.reducedMotion, false),
        particles: asBoolean(effectsRecord.particles, false),
        tilt: asBoolean(effectsRecord.tilt, false),
        cursorGlow: asBoolean(effectsRecord.cursorGlow, false),
        cursorStyle: ["dot", "snowball", "pixel"].includes(String(effectsRecord.cursorStyle))
          ? effectsRecord.cursorStyle as ThemeEffects["cursorStyle"]
          : "none",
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

export function applyTemplate(
  doc: ProfileDocument,
  templateId: TemplatePreset,
  version: 1 | 2 = 2,
): ProfileDocument {
  const template = PROFILE_TEMPLATES.find((t) => t.id === templateId);
  if (!template) return doc;
  const design = version === 2 ? { ...template.theme, ...template.design } : template.theme;
  return normalizeProfileDocument({
    ...doc,
    theme: {
      ...doc.theme,
      ...design,
      templateStyleVersion: version,
      backgroundKind: design.backgroundKind ?? "preset",
      backgroundImageUrl: design.backgroundImageUrl ?? "",
      backgroundVideoUrl: "",
      effects: {
        ...DEFAULT_THEME.effects,
        ...template.theme.effects,
        reducedMotion: doc.theme.effects.reducedMotion,
      },
    },
  });
}

/** Detects a social platform from a URL. Returns null if not recognized. */
export function detectSocialPlatform(url: string): SocialPlatform | null {
  const raw = url.trim().toLowerCase();
  if (!raw) return null;
  const patterns: [RegExp, SocialPlatform][] = [
    [/(^|\/\/)instagram\.com/i, "instagram"],
    [/(^|\/\/)tiktok\.com/i, "tiktok"],
    [/(^|\/\/)youtube\.com|youtu\.be/i, "youtube"],
    [/(^|\/\/)x\.com|twitter\.com/i, "x"],
    [/(^|\/\/)discord\.gg|discord\.com/i, "discord"],
    [/(^|\/\/)github\.com/i, "github"],
    [/(^|\/\/)linkedin\.com/i, "linkedin"],
    [/(^|\/\/)twitch\.tv/i, "twitch"],
    [/(^|\/\/)open\.spotify\.com/i, "spotify"],
    [/(^|\/\/)t\.me|telegram\.org/i, "telegram"],
    [/(^|\/\/)reddit\.com/i, "reddit"],
    [/(^|\/\/)facebook\.com/i, "facebook"],
    [/(^|\/\/)pinterest\.com/i, "pinterest"],
  ];
  for (const [pattern, platform] of patterns) {
    if (pattern.test(raw)) return platform;
  }
  if (raw.startsWith("mailto:")) return "email";
  if (raw.startsWith("http")) return "website";
  return null;
}

export const SOCIAL_DISPLAY_LAYOUTS = ["horizontal", "grid", "vertical", "masonry"] as const;
export type SocialDisplayLayout = (typeof SOCIAL_DISPLAY_LAYOUTS)[number];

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
