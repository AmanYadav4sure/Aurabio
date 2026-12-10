import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "@phosphor-icons/react/ssr";

import { ErrorState } from "@/components/shared/error-state";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Page not found",
  description: "The page you are looking for does not exist or has moved.",
};

export default function NotFound() {
  return (
    <ErrorState
      code="404"
      title="Page not found."
      description="Check the address or return to the homepage."
    >
      <Link
        href="/"
        className={cn(buttonVariants({ size: "lg" }), "h-11 px-5")}
      >
        <ArrowLeft aria-hidden="true" />
        Back home
      </Link>
    </ErrorState>
  );
}
