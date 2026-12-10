"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import type { ReactNode } from "react";

import { templateReturnPath } from "@/lib/template-intent";

export function TemplateAuthLink({ href, children }: { href: "/sign-up" | "/sign-in"; children: ReactNode }) {
  const returnPath = templateReturnPath(useSearchParams().get("redirect_url"));
  return (
    <Link href={returnPath ? { pathname: href, query: { redirect_url: returnPath } } : href} className="text-foreground underline underline-offset-4">
      {children}
    </Link>
  );
}
