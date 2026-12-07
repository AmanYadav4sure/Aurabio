import { z } from "zod";

import {
  CATEGORIES,
  THEMES,
  USERNAME_MAX_LENGTH,
  USERNAME_MIN_LENGTH,
  validateUsername,
} from "@/lib/username";

export const AVATAR_OPTIONS = [
  { url: "/avatars/pfp-3.jpg", label: "Portrait one" },
  { url: "/avatars/pfp-2.png", label: "Portrait two" },
  { url: "/avatars/pfp-1.png", label: "Portrait three" },
  { url: "/avatars/pfp-4.png", label: "Portrait four" },
] as const;

const avatarUrls = AVATAR_OPTIONS.map((option) => option.url) as [
  string,
  ...string[],
];

export const identityStepSchema = z.object({
  username: z
    .string()
    .trim()
    .min(USERNAME_MIN_LENGTH)
    .max(USERNAME_MAX_LENGTH)
    .superRefine((value, ctx) => {
      const problem = validateUsername(value);
      if (problem) ctx.addIssue({ code: "custom", message: problem });
    }),
  displayName: z
    .string()
    .trim()
    .min(2, "Use at least 2 characters.")
    .max(60, "Keep the display name under 60 characters."),
});

export const categoryStepSchema = z.object({
  category: z.enum(CATEGORIES),
  theme: z.enum(THEMES),
});

export const avatarStepSchema = z.object({
  avatarUrl: z.enum(avatarUrls),
  bio: z
    .string()
    .trim()
    .min(10, "Write at least 10 characters.")
    .max(280, "Keep the bio under 280 characters."),
});

export type OnboardingStep = "identity" | "category" | "finish";

export const STEP_ORDER: OnboardingStep[] = ["identity", "category", "finish"];

export const STEP_LABELS: Record<OnboardingStep, string> = {
  identity: "Your handle",
  category: "Your work",
  finish: "Your look",
};
