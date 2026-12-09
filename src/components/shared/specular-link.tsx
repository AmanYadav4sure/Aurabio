"use client";

import { useRouter } from "next/navigation";
import { ArrowUpRight } from "@phosphor-icons/react/ssr";

import SpecularButton from "@/components/bits/specular-button";

/**
 * React Bits `SpecularButton` wired to a route. The component renders a
 * `<button>`, so navigation goes through the router instead of nesting it
 * inside a link.
 */
export function SpecularLink({
  href,
  label,
  tone = "dark",
}: {
  href: string;
  label: string;
  tone?: "dark" | "light";
}) {
  const router = useRouter();
  const dark = tone === "dark";

  return (
    <SpecularButton
      size="md"
      radius={12}
      tint={dark ? "#141416" : "#ffffff"}
      tintOpacity={1}
      textColor={dark ? "#f6f6f4" : "#1d1d1f"}
      lineColor="#ffffff"
      baseColor={dark ? "#4a4a4a" : "#c9c9c4"}
      intensity={dark ? 0.95 : 0.75}
      idleIntensity={0.28}
      shineSize={9}
      shineFade={30}
      thickness={1.1}
      glow={0.9}
      speed={0.3}
      proximity={320}
      onClick={() => router.push(href)}
      className="font-medium"
    >
      {label}
      <ArrowUpRight aria-hidden="true" className="size-4" />
    </SpecularButton>
  );
}
