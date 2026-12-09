import { z } from "zod";

import {
  APPEARANCE_LAYOUTS,
  BACKGROUND_KINDS,
  FONT_CHOICES,
  PROFILE_CATEGORIES,
  SECTION_KINDS,
  SOCIAL_DISPLAY_LAYOUTS,
  SOCIAL_PLATFORMS,
  THEME_PRESETS,
  WIDGET_KINDS,
} from "@/lib/profile-document";

const platformIds = SOCIAL_PLATFORMS.map((platform) => platform.id) as [
  string,
  ...string[],
];

const idSchema = z.string().trim().min(1).max(80);
const shortText = z.string().trim().max(80);
const bodyText = z.string().trim().max(1200);

export const profileBasicsSchema = z.object({
  username: z.string().trim().min(3).max(20),
  displayName: z.string().trim().min(2, "Use at least 2 characters.").max(60),
  headline: z.string().trim().max(80).default(""),
  bio: z.string().trim().max(280).default(""),
  category: z.union([z.enum(PROFILE_CATEGORIES), z.literal("")]),
  avatarUrl: z.string().trim().max(500).default(""),
  bannerUrl: z.string().trim().max(500).default(""),
  isVisible: z.boolean(),
});

export type ProfileBasicsInput = z.infer<typeof profileBasicsSchema>;

export const profileDocumentSchema = z.object({
  displayName: z.string().trim().min(2, "Use at least 2 characters.").max(60),
  headline: z.string().trim().max(80).default(""),
  bio: z.string().trim().max(280).default(""),
  category: z.union([z.enum(PROFILE_CATEGORIES), z.literal("")]),
  avatarUrl: z.string().trim().max(500).default(""),
  bannerUrl: z.string().trim().max(500).default(""),
  isVisible: z.boolean(),
  theme: z.object({
    preset: z.enum(THEME_PRESETS),
    accent: z.string().trim().max(7),
    font: z.enum(FONT_CHOICES),
    background: z.enum(THEME_PRESETS),
    backgroundKind: z.enum(BACKGROUND_KINDS).default("preset"),
    backgroundColor: z.string().trim().max(7).default("#070708"),
    gradientFrom: z.string().trim().max(7).default("#0b0b12"),
    gradientTo: z.string().trim().max(7).default("#1a1030"),
    backgroundImageUrl: z.string().trim().max(500).default(""),
    backgroundVideoUrl: z.string().trim().max(500).default(""),
    overlayOpacity: z.number().min(0).max(0.9).default(0.35),
    layout: z.enum(APPEARANCE_LAYOUTS).default("vertical"),
    socialLayout: z.enum(SOCIAL_DISPLAY_LAYOUTS).default("horizontal"),
    textColor: z.string().trim().max(16).default("#ffffff"),
    cardOpacity: z.number().min(0).max(1).default(0.8),
    effects: z.object({
      grain: z.boolean(),
      glow: z.boolean(),
      blur: z.number().min(0).max(24).default(0),
      reducedMotion: z.boolean().default(false),
      particles: z.boolean().default(false),
      tilt: z.boolean().default(false),
      cursorGlow: z.boolean().default(false),
      cursorStyle: z.enum(["none", "dot", "snowball", "pixel"]).default("none"),
    }),
  }),
  socials: z
    .array(
      z.object({
        id: idSchema,
        platform: z.enum(platformIds),
        url: z.string().trim().max(500),
        label: shortText.default(""),
        position: z.number().int().min(0).max(99),
        visible: z.boolean(),
      }),
    )
    .max(12)
    .default([]),
  sections: z
    .array(
      z.object({
        id: idSchema,
        kind: z.enum(SECTION_KINDS),
        title: shortText.default(""),
        body: bodyText.default(""),
        position: z.number().int().min(0).max(99),
        visible: z.boolean(),
      }),
    )
    .max(12)
    .default([]),
  widgets: z
    .array(
      z.object({
        id: idSchema,
        kind: z.enum(WIDGET_KINDS),
        position: z.number().int().min(0).max(99),
        enabled: z.boolean(),
        config: z.record(z.string().max(24), z.string().max(1200)).default({}),
      }),
    )
    .max(8)
    .default([]),
});

export type ProfileDocumentInput = z.infer<typeof profileDocumentSchema>;

export const hostnameSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(4)
  .max(253)
  .regex(
    /^(?!-)[a-z0-9-]{1,63}(\.(?!-)[a-z0-9-]{1,63})+$/,
    "Enter a hostname like yourname.com.",
  );
