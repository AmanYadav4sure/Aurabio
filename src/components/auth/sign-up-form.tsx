"use client";

import { SignUp } from "@clerk/nextjs";
import { useSearchParams } from "next/navigation";

import { signUpOnboardingPath } from "@/lib/template-intent";

export function SignUpForm() {
  const destination = signUpOnboardingPath(useSearchParams().get("redirect_url"));
  return <SignUp forceRedirectUrl={destination} fallbackRedirectUrl={destination} signInUrl="/sign-in" />;
}
