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

export type TemplateDefinition = {
  id: TemplatePreset;
  name: string;
  description: string;
  theme: Partial<Omit<ProfileThemeState, "effects">> & {
    effects?: Partial<ThemeEffects>;
  };
};

export const PROFILE_TEMPLATES: TemplateDefinition[] = [
  {
    id: "void-bloom",
    name: "Void Bloom",
    description: "Midnight petals and violet light. An immersive creator page.",
    theme: {
      preset: "noir", background: "noir", backgroundKind: "image",
      backgroundImageUrl: "/templates/void-bloom.svg", overlayOpacity: 0.24,
      accent: "#e7b6ff", textColor: "#fff6ff", font: "serif",
      layout: "vertical", socialLayout: "horizontal", cardOpacity: 0.4,
      effects: { glow: true, grain: true, particles: true, blur: 8 },
    },
  },
  {
    id: "solar-flare",
    name: "Solar Flare",
    description: "Molten orange rings on deep black. Built to stand out.",
    theme: {
      preset: "noir", background: "noir", backgroundKind: "image",
      backgroundImageUrl: "/templates/solar-flare.svg", overlayOpacity: 0.22,
      accent: "#ffb35a", textColor: "#fff4e8", font: "sans",
      layout: "vertical", socialLayout: "horizontal", cardOpacity: 0.42,
      effects: { glow: true, grain: true, particles: true, blur: 6 },
    },
  },
  {
    id: "chrome-orbit",
    name: "Chrome Orbit",
    description: "Sculptural silver geometry in a dark blue atmosphere.",
    theme: {
      preset: "slate", background: "slate", backgroundKind: "image",
      backgroundImageUrl: "/templates/chrome-orbit.svg", overlayOpacity: 0.25,
      accent: "#c7e7ff", textColor: "#f4fbff", font: "sans",
      layout: "grid", socialLayout: "horizontal", cardOpacity: 0.37,
      effects: { glow: true, grain: false, particles: true, blur: 10 },
    },
  },
  {
    id: "electric-storm",
    name: "Electric Storm",
    description: "Acid green lightning and sharp futuristic energy.",
    theme: {
      preset: "noir", background: "noir", backgroundKind: "image",
      backgroundImageUrl: "/templates/electric-storm.svg", overlayOpacity: 0.27,
      accent: "#baff40", textColor: "#f7ffe7", font: "mono",
      layout: "vertical", socialLayout: "grid", cardOpacity: 0.34,
      effects: { glow: true, grain: true, particles: true, blur: 6 },
    },
  },
  {
    id: "minimal-dark",
    name: "Minimal Dark",
    description: "Clean and focused. Black background, white text, subtle borders.",
    theme: {
      preset: "noir",
      accent: "#ffffff",
      font: "sans",
      background: "noir",
      layout: "vertical",
      effects: { grain: false, glow: false, blur: 0, reducedMotion: false },
      cardOpacity: 0.6,
      textColor: "#ffffff",
    },
  },
  {
    id: "neon-cyber",
    name: "Neon Cyber",
    description: "Vibrant neon accents on a dark canvas. Tech-forward aesthetic.",
    theme: {
      preset: "slate",
      accent: "#a855f7",
      font: "mono",
      background: "slate",
      layout: "grid",
      effects: { grain: false, glow: true, blur: 0, reducedMotion: false },
      cardOpacity: 0.7,
      textColor: "#e8e3f5",
    },
  },
  {
    id: "developer",
    name: "Developer",
    description: "Monospace typography, code-editor feel, GitHub integration ready.",
    theme: {
      preset: "slate",
      accent: "#22d3ee",
      font: "mono",
      background: "slate",
      layout: "vertical",
      effects: { grain: false, glow: true, blur: 0, reducedMotion: false },
      cardOpacity: 0.75,
      textColor: "#e2e8f0",
    },
  },
  {
    id: "creative-designer",
    name: "Creative Designer",
    description: "Warm accents, serif typography, gallery-ready layout.",
    theme: {
      preset: "paper",
      accent: "#e5c3a6",
      font: "serif",
      background: "paper",
      layout: "masonry",
      effects: { grain: false, glow: false, blur: 0, reducedMotion: false },
      cardOpacity: 0.85,
      textColor: "#17150f",
    },
  },
  {
    id: "content-creator",
    name: "Content Creator",
    description: "Social-first layout with prominent links and media sections.",
    theme: {
      preset: "noir",
      accent: "#f472b6",
      font: "sans",
      background: "noir",
      layout: "vertical",
      effects: { grain: false, glow: true, blur: 0, reducedMotion: false },
      cardOpacity: 0.65,
      textColor: "#ffffff",
    },
  },
  {
    id: "gaming",
    name: "Gaming",
    description: "Dark, immersive, with glowing accents and bold typography.",
    theme: {
      preset: "noir",
      accent: "#22c55e",
      font: "sans",
      background: "noir",
      layout: "grid",
      effects: { grain: true, glow: true, blur: 2, reducedMotion: false },
      cardOpacity: 0.5,
      textColor: "#ffffff",
    },
  },
  {
    id: "glass-profile",
    name: "Glass Profile",
    description: "Translucent glass cards over a gradient background.",
    theme: {
      preset: "slate",
      accent: "#cfd6df",
      font: "sans",
      background: "slate",
      layout: "vertical",
      effects: { grain: false, glow: true, blur: 4, reducedMotion: false },
      cardOpacity: 0.3,
      textColor: "#eef1f6",
    },
  },
  {
    id: "elegant-minimal",
    name: "Elegant Minimal",
    description: "Refined typography, generous whitespace, classic elegance.",
    theme: {
      preset: "paper",
      accent: "#8b7355",
      font: "serif",
      background: "paper",
      layout: "vertical",
      effects: { grain: false, glow: false, blur: 0, reducedMotion: false },
      cardOpacity: 0.9,
      textColor: "#17150f",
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
): ProfileDocument {
  const template = PROFILE_TEMPLATES.find((t) => t.id === templateId);
  if (!template) return doc;
  return normalizeProfileDocument({
    ...doc,
    theme: {
      ...doc.theme,
      ...template.theme,
      backgroundKind: template.theme.backgroundKind ?? "preset",
      backgroundImageUrl: template.theme.backgroundImageUrl ?? "",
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
