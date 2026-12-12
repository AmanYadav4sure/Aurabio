"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight } from "@phosphor-icons/react/ssr";
import { SignInButton, SignUpButton, UserButton, useAuth } from "@clerk/nextjs";

export function HeaderAccount() {
  const [mounted, setMounted] = useState(false);
  const { isLoaded, isSignedIn } = useAuth();
  useEffect(() => {
    const timer = window.setTimeout(() => setMounted(true), 0);
    return () => window.clearTimeout(timer);
  }, []);

  if (!mounted || !isLoaded) return <span className="hidden h-10 w-44 lg:block" aria-hidden="true" />;
  if (isSignedIn) return <>
    <Link href="/dashboard" className="hidden text-sm font-semibold text-[#45424b] hover:text-[#397c24] focus-visible:ring-2 focus-visible:ring-ring lg:inline-flex">Dashboard</Link>
    <UserButton />
  </>;
  return <>
    <SignInButton mode="redirect"><button type="button" className="hidden h-10 items-center rounded-xl border border-[#afca86] px-5 text-sm font-semibold text-[#45424b] transition-colors hover:text-[#397c24] focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none lg:inline-flex">Log in</button></SignInButton>
    <SignUpButton mode="redirect"><button type="button" className="hidden h-9 items-center gap-2 rounded-md bg-[#1d1b23] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#155c17] focus-visible:ring-2 focus-visible:ring-[#397c24] lg:inline-flex">Get started <ArrowRight size={18} aria-hidden="true" /></button></SignUpButton>
  </>;
}
