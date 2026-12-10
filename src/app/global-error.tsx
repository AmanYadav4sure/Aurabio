"use client";

import { ArrowCounterClockwise as RotateCcw } from "@phosphor-icons/react/ssr";

import { ErrorState } from "@/components/shared/error-state";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site";

import "./globals.css";

export default function GlobalError({
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-dvh bg-background font-sans text-foreground antialiased">
        <title>Something went wrong · {siteConfig.name}</title>
        <main className="flex min-h-dvh flex-col justify-center">
          <ErrorState
            code="Site error"
            title="AuraBio couldn’t load."
            description="Try loading the site again."
          >
            <Button
              variant="default"
              size="lg"
              className="h-11 px-5"
              onClick={retry}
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
