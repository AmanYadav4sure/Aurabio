import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { SignIn } from "@clerk/nextjs";

import { AuthSkeleton } from "@/components/auth/auth-skeleton";
import { TemplateAuthLink } from "@/components/auth/template-auth-link";

export const metadata: Metadata = {
  title: "Sign in",
  robots: { index: false, follow: false },
};

export default function SignInPage() {
  return (
    <div className="flex w-full justify-center px-4 py-12 md:py-20">
      <div className="w-full max-w-md">
        <p className="font-mono text-[10px] tracking-[0.18em] text-muted-foreground uppercase">
          Account
        </p>
        <h1 className="mt-3 font-display text-4xl leading-[0.98] tracking-[-0.02em]">
          Welcome back.
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          Sign in to manage your page. New here?{" "}
          <Suspense fallback={<Link href="/sign-up" className="text-foreground underline underline-offset-4">Create one</Link>}>
            <TemplateAuthLink href="/sign-up">Create one</TemplateAuthLink>
          </Suspense>
          .
        </p>

        <div className="mt-8">
          <Suspense fallback={<AuthSkeleton />}>
            <SignIn fallbackRedirectUrl="/dashboard" signUpUrl="/sign-up" />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
