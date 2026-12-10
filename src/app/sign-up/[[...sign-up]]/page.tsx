import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { SignUp } from "@clerk/nextjs";

import { AuthSkeleton } from "@/components/auth/auth-skeleton";
import { TemplateAuthLink } from "@/components/auth/template-auth-link";

export const metadata: Metadata = {
  title: "Create your page",
  robots: { index: false, follow: false },
};

export default function SignUpPage() {
  return (
    <div className="flex w-full justify-center px-4 py-12 md:py-20">
      <div className="w-full max-w-md">
        <h1 className="font-display text-4xl leading-tight tracking-[-0.02em]">
          Create your AuraBio page
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          Set up your account, then choose your handle. Already have an account?{" "}
          <Suspense fallback={<Link href="/sign-in" className="text-foreground underline underline-offset-4">Sign in</Link>}>
            <TemplateAuthLink href="/sign-in">Sign in</TemplateAuthLink>
          </Suspense>
          .
        </p>

        <div className="mt-8">
          <Suspense fallback={<AuthSkeleton />}>
            <SignUp fallbackRedirectUrl="/onboarding" signInUrl="/sign-in" />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
