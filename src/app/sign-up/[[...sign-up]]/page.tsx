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
        <p className="font-mono text-[10px] tracking-[0.18em] text-muted-foreground uppercase">
          New account
        </p>
        <h1 className="mt-3 font-display text-4xl leading-[0.98] tracking-[-0.02em]">
          Claim your handle.
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          Three short steps after this: your username, what you make, and a
          portrait. Already have an account?{" "}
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
