/**
 * Feedback validation shared by the API and the tests. Import-free: no server
 * modules, no database, no secrets.
 */

export const FEEDBACK_CATEGORIES = ["bug", "idea", "other"] as const;
export type FeedbackCategory = (typeof FEEDBACK_CATEGORIES)[number];

export const FEEDBACK_STATUSES = ["new", "reviewing", "resolved"] as const;
export type FeedbackStatus = (typeof FEEDBACK_STATUSES)[number];

export type FeedbackInput = {
  category: FeedbackCategory;
  message: string;
  pagePath: string;
};

export type FeedbackValidation =
  | { ok: true; value: FeedbackInput }
  | { ok: false; error: string };

/**
 * A hidden `website` field catches naive bots. A filled honeypot is accepted
 * silently by the API and never stored, so the bot gets no signal.
 */
export function validateFeedback(raw: {
  category?: unknown;
  message?: unknown;
  pagePath?: unknown;
  website?: unknown;
}): FeedbackValidation & { honeypot?: boolean } {
  if (typeof raw.website === "string" && raw.website.trim().length > 0) {
    return { ok: false, error: "ignored", honeypot: true };
  }

  const category = FEEDBACK_CATEGORIES.includes(
    raw.category as FeedbackCategory,
  )
    ? (raw.category as FeedbackCategory)
    : null;

  if (!category) {
    return { ok: false, error: "Choose what kind of feedback this is." };
  }

  const message = typeof raw.message === "string" ? raw.message.trim() : "";
  if (message.length < 10) {
    return { ok: false, error: "Write at least 10 characters." };
  }
  if (message.length > 2000) {
    return { ok: false, error: "Keep feedback under 2000 characters." };
  }

  const rawPath = typeof raw.pagePath === "string" ? raw.pagePath.trim() : "";
  const pagePath = rawPath.startsWith("/") ? rawPath.slice(0, 200) : "";

  return { ok: true, value: { category, message, pagePath } };
}

export const FEEDBACK_CATEGORY_LABELS: Record<FeedbackCategory, string> = {
  bug: "Bug",
  idea: "Idea",
  other: "Other",
};
