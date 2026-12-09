import type { Metadata } from "next";
import { publicPageMetadata } from "@/lib/page-metadata";
import Link from "next/link";
import { ArrowUpRight, Check, X } from "@phosphor-icons/react/ssr";

import { SpotlightCard } from "@/components/bits/spotlight-card";
import { Container } from "@/components/layout/container";
import { buttonVariants } from "@/components/ui/button";
import { siteConfig } from "@/config/site";
import { profileAddress } from "@/lib/urls";
import { cn } from "@/lib/utils";

const FREE_FEATURES = [
  { label: "1 profile page", included: true },
  { label: "3 starter templates", included: true },
  { label: "Social links", included: true },
  { label: "Music player", included: true },
  { label: "Basic effects", included: true },
  { label: "All 12 templates", included: false },
  { label: "Custom domain", included: false },
  { label: "GitHub repositories", included: false },
  { label: "Analytics", included: false },
];

const PRO_FEATURES = [
  { label: "Unlimited pages", included: true },
  { label: "All 12 templates", included: true },
  { label: "Social links & widgets", included: true },
  { label: "Music player", included: true },
  { label: "Advanced effects & backgrounds", included: true },
  { label: "GitHub repository cards", included: true },
  { label: "Custom domain", included: true },
  { label: "Analytics dashboard", included: true },
  { label: "Priority support", included: true },
];

const COMPARISON = [
  { feature: "Profile pages", free: "1", pro: "Unlimited" },
  { feature: "Templates", free: "3", pro: "All 12" },
  { feature: "Social links", free: "✓", pro: "✓" },
  { feature: "Music player", free: "✓", pro: "✓" },
  { feature: "Effects & backgrounds", free: "Basic", pro: "Advanced" },
  { feature: "GitHub repository cards", free: "—", pro: "✓" },
  { feature: "Custom domain", free: "—", pro: "✓" },
  { feature: "Analytics dashboard", free: "—", pro: "✓" },
  { feature: "Priority support", free: "—", pro: "✓" },
];

const FAQ = [
  {
    question: "Can I cancel anytime?",
    answer:
      "Yes. Pro is billed monthly and you can cancel from your dashboard at any time. You keep access until the end of the current billing period.",
  },
  {
    question: "Do I lose my profile if I downgrade?",
    answer:
      "No. Your content stays exactly as it is. Pro-only features such as the custom domain and GitHub cards simply stop displaying until you upgrade again.",
  },
  {
    question: "Is there a free trial?",
    answer:
      "You can use the free plan for as long as you like with no credit card required. Pro includes a 14-day trial when you first subscribe.",
  },
  {
    question: "What payment methods do you accept?",
    answer:
      "All major credit and debit cards through our payment provider. Billing details are never stored on our servers.",
  },
];

export const metadata: Metadata = publicPageMetadata({
  title: "Pricing",
  description: `Free to start, $19/month for Pro. One page for your links, work and music on ${siteConfig.name}.`,
  alternates: { canonical: "/pricing" },
});

function FeatureList({
  features,
  tone,
}: {
  features: typeof FREE_FEATURES;
  tone: "light" | "dark";
}) {
  return (
    <ul
      className={cn(
        "mt-7 flex flex-col gap-3 border-t pt-6",
        tone === "dark" ? "border-white/12" : "border-border",
      )}
    >
      {features.map((feature) => (
        <li key={feature.label} className="flex items-center gap-3 text-sm">
          <span
            className={cn(
              "flex size-5 shrink-0 items-center justify-center rounded-full",
              feature.included
                ? tone === "dark"
                  ? "bg-white text-black"
                  : "bg-foreground text-background"
                : tone === "dark"
                  ? "bg-white/[0.06] text-white/30"
                  : "bg-surface-raised text-muted-foreground/50",
            )}
          >
            {feature.included ? (
              <Check className="size-3" aria-hidden="true" />
            ) : (
              <X className="size-3" aria-hidden="true" />
            )}
          </span>
          <span
            className={cn(
              feature.included
                ? tone === "dark"
                  ? "text-white/85"
                  : "text-foreground/80"
                : tone === "dark"
                  ? "text-white/35"
                  : "text-muted-foreground/60",
            )}
          >
            {feature.label}
          </span>
        </li>
      ))}
    </ul>
  );
}

export default function PricingPage() {
  return (
    <section className="relative isolate overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-aurora opacity-70"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-grid opacity-30"
      />

      <Container className="py-16 md:py-24">
        <div className="mx-auto max-w-2xl text-center">
          <p className="font-mono text-eyebrow tracking-[0.18em] text-muted-foreground uppercase">
            Pricing
          </p>
          <h1 className="mt-4 text-balance font-heading text-heading-1">
            One price.
            <br />
            Everything you need.
          </h1>
          <p className="mx-auto mt-5 max-w-lg text-body-lg leading-relaxed text-muted-foreground">
            Start free and upgrade when your page starts doing work for you.
            All templates and features are included in Pro — no add-ons.
          </p>
          <p className="mt-6 inline-flex items-center rounded-full border border-border bg-background/60 px-4 py-1.5 font-mono text-xs text-muted-foreground">
            {profileAddress("yourname")}
          </p>
        </div>

        <div className="mx-auto mt-12 grid max-w-4xl gap-5 md:mt-14 md:grid-cols-2">
          <SpotlightCard
            theme="light"
            spotlightColor="#18181b"
            intensity={0.1}
            spotlightSize={360}
            softness={0.82}
            borderGlow={0.55}
            proximity={90}
            smoothing={0.34}
            className="flex h-full flex-col p-7 sm:p-9"
            style={{ borderRadius: 24 }}
          >
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-lg font-medium text-foreground">Free</h2>
              <span className="rounded-full border border-border px-3 py-1 text-[11px] text-muted-foreground">
                Forever
              </span>
            </div>
            <p className="mt-2 text-sm text-muted-foreground">
              Everything to publish a clean, personal page.
            </p>
            <p className="mt-6 flex items-baseline gap-1.5">
              <span className="font-heading text-5xl tracking-[-0.03em] text-foreground">
                $0
              </span>
              <span className="text-sm text-muted-foreground">/ month</span>
            </p>

            <FeatureList features={FREE_FEATURES} tone="light" />

            <Link
              href="/create"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "mt-8 w-full justify-center gap-2",
              )}
            >
              Start free
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </Link>
          </SpotlightCard>

          <div className="relative flex">
            <SpotlightCard
              theme="dark"
              spotlightColor="#ffffff"
              intensity={0.16}
              spotlightSize={440}
              softness={0.75}
              borderGlow={0.8}
              proximity={100}
              smoothing={0.3}
              className="flex h-full w-full flex-col p-7 text-white sm:p-9"
              style={{ borderRadius: 24 }}
            >
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-lg font-medium text-white">Pro</h2>
                <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] text-white/80">
                  14-day trial
                </span>
              </div>
              <p className="mt-2 text-sm text-white/55">
                Every template, effect and integration, unlocked.
              </p>
              <p className="mt-6 flex items-baseline gap-1.5">
                <span className="font-heading text-5xl tracking-[-0.03em] text-white">
                  $19
                </span>
                <span className="text-sm text-white/45">/ month</span>
              </p>

              <FeatureList features={PRO_FEATURES} tone="dark" />

              <Link
                href="/create?plan=pro"
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "mt-8 w-full justify-center gap-2 bg-white text-black hover:bg-white/90",
                )}
              >
                Start Pro trial
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </Link>
              <p className="mt-3 text-center text-[11px] text-white/35">
                No card required for the trial. Cancel anytime.
              </p>
            </SpotlightCard>
            <div className="absolute -top-3 left-7 rounded-full bg-foreground px-3 py-1 text-[10px] font-semibold tracking-[0.08em] text-background uppercase">
              Most popular
            </div>
          </div>
        </div>

        <div className="mx-auto mt-20 max-w-3xl">
          <h2 className="text-center font-heading text-heading-3 text-foreground">
            Compare plans
          </h2>
          <p className="mt-2 text-center text-sm text-muted-foreground">
            Everything you get, side by side.
          </p>

          <div className="mt-6 overflow-x-auto rounded-2xl border border-border bg-background">
            <table className="w-full min-w-[520px] border-collapse text-left">
              <thead>
                <tr className="border-b border-border">
                  <th className="p-4 text-xs font-medium tracking-[0.08em] text-muted-foreground uppercase">
                    Feature
                  </th>
                  <th className="p-4 text-center text-xs font-medium tracking-[0.08em] text-muted-foreground uppercase">
                    Free
                  </th>
                  <th className="p-4 text-center text-xs font-medium tracking-[0.08em] text-foreground uppercase">
                    Pro
                  </th>
                </tr>
              </thead>
              <tbody>
                {COMPARISON.map((row) => (
                  <tr
                    key={row.feature}
                    className="border-b border-border last:border-0"
                  >
                    <td className="p-4 text-sm text-foreground/80">
                      {row.feature}
                    </td>
                    <td className="p-4 text-center text-sm text-muted-foreground">
                      {row.free}
                    </td>
                    <td className="p-4 text-center text-sm font-medium text-foreground">
                      {row.pro}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="mx-auto mt-20 max-w-3xl">
          <h2 className="text-center text-sm font-medium tracking-[0.08em] text-muted-foreground uppercase">
            Questions
          </h2>
          <div className="mt-6 divide-y divide-border border-y border-border">
            {FAQ.map((item) => (
              <details key={item.question} className="group py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm text-foreground/80">
                  {item.question}
                  <span className="text-muted-foreground transition-transform group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  {item.answer}
                </p>
              </details>
            ))}
          </div>
        </div>

        <SpotlightCard
          theme="light"
          spotlightColor="#18181b"
          intensity={0.08}
          spotlightSize={520}
          softness={0.9}
          borderGlow={0.4}
          proximity={120}
          className="mx-auto mt-16 flex max-w-2xl flex-col items-center p-8 text-center sm:p-10"
          style={{ borderRadius: 24 }}
        >
          <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
            Not sure yet? Explore the templates first — every one is built from
            the same parts you get on day one.
          </p>
          <div className="mt-5 flex flex-col items-center gap-3 sm:flex-row">
            <Link
              href="/templates"
              className={cn(
                buttonVariants({ size: "sm" }),
                "gap-2 bg-foreground text-background hover:bg-foreground/90",
              )}
            >
              Browse templates
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </Link>
            <Link
              href="/create"
              className={cn(buttonVariants({ variant: "outline", size: "sm" }), "gap-2")}
            >
              Claim your handle
            </Link>
          </div>
        </SpotlightCard>
      </Container>
    </section>
  );
}
