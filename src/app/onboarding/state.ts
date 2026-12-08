import type { OnboardingStep } from "@/lib/onboarding";

/**
 * Shared onboarding action state.
 *
 * It lives outside `actions.ts` because a `"use server"` module may only export
 * async functions; exporting this object from there breaks module evaluation in
 * a production build.
 */
export type OnboardingState = {
  status: "idle" | "saved" | "error";
  step?: OnboardingStep;
  done?: boolean;
  message?: string;
  fieldErrors?: Record<string, string>;
};

export const initialOnboardingState: OnboardingState = { status: "idle" };
