"use client";

import { ArrowCounterClockwise as RotateCcw } from "@phosphor-icons/react/ssr";

import { ErrorState } from "@/components/shared/error-state";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site";

import "./globals.css";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-dvh bg-background font-sans text-foreground antialiased">
        <title>Something went wrong · {siteConfig.name}</title>
        <main className="flex min-h-dvh flex-col justify-center">
          <ErrorState
            code="Something broke"
            title="The app hit an unexpected error."
            description="This one reached the root of the app, so the page could not render. Try again. The error has been surfaced for investigation."
          >
            <Button
              variant="gradient"
              size="lg"
              className="h-11 px-5"
              onClick={() => reset()}
            >
              <RotateCcw aria-hidden="true" />
              Try again
            </Button>
          </ErrorState>
        </main>
      </body>
    </html>
  );
}
