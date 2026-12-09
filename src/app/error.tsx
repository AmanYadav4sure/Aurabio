"use client";

import Link from "next/link";
import { ArrowLeft, ArrowCounterClockwise as RotateCcw } from "@phosphor-icons/react/ssr";

import { ErrorState } from "@/components/shared/error-state";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function RouteError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <ErrorState
      code="Something broke"
      title="That was not supposed to happen."
      description="An unexpected error interrupted this page. Try again. If it keeps happening, the issue is on our side."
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
