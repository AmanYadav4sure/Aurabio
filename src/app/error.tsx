"use client";

import Link from "next/link";
import { ArrowLeft, ArrowCounterClockwise as RotateCcw } from "@phosphor-icons/react/ssr";

import { ErrorState } from "@/components/shared/error-state";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function RouteError({
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  return (
    <ErrorState
      code="Page error"
      title="This page couldn’t load."
      description="Try loading it again, or return to the homepage."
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
      <Link
        href="/"
        className={cn(
          buttonVariants({ variant: "outline", size: "lg" }),
          "h-11 px-5",
        )}
      >
        <ArrowLeft aria-hidden="true" />
        Back home
      </Link>
    </ErrorState>
  );
}
