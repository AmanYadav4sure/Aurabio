"use client";

import { useAuth } from "@clerk/nextjs";
import { ArrowRight } from "@phosphor-icons/react/ssr";
import Link from "next/link";

export function FooterAction() {
  const { isLoaded, isSignedIn } = useAuth();
  return <Link href={isLoaded && isSignedIn ? "/dashboard" : "/create"} className="site-footer__action">
    {isLoaded && isSignedIn ? "Open your dashboard" : "Create your AuraBio"}
    <ArrowRight size={19} aria-hidden="true" />
  </Link>;
}
