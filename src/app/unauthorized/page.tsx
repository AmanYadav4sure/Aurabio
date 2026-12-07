import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "No access",
  robots: { index: false, follow: false },
};

export default function UnauthorizedPage() {
  return (
    <div className="mx-auto flex w-full max-w-(--container-page) flex-col items-start px-4 py-20 md:px-6 md:py-28">
      <p className="font-mono text-[10px] tracking-[0.18em] text-muted-foreground uppercase">
        No access
      </p>
      <h1 className="mt-3 max-w-xl font-display text-4xl leading-[0.98] tracking-[-0.02em] text-balance md:text-5xl">
        This page is not yours to open.
      </h1>
      <p className="mt-4 max-w-md text-sm leading-relaxed text-muted-foreground">
        Your account does not have permission for this area. If you were sent
        here by mistake, sign in with the account that owns the page.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link
          href="/sign-in"
          className="inline-flex h-10 items-center rounded-lg bg-foreground px-4 text-sm font-medium text-background transition-colors hover:bg-foreground/90"
        >
          Sign in
        </Link>
        <Link
          href="/"
          className="inline-flex h-10 items-center rounded-lg border border-border px-4 text-sm font-medium text-foreground transition-colors hover:bg-surface"
        >
          Back to the landing page
        </Link>
      </div>
    </div>
  );
}
