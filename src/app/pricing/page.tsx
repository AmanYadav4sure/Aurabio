import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowUpRight,
  Check,
  X,
  Zap,
  Sparkles,
  Crown,
  Globe,
  Music2,
  Palette,
  Shield,
  Headphones,
  Lock,
  Infinity,
} from "lucide-react";

import { Container } from "@/components/layout/container";
import { SectionHeading } from "@/components/landing/section-heading";
import { SpotlightCard } from "@/components/bits/spotlight-card";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const PLANS = [
  {
    id: "free",
    name: "Free",
    price: "$0",
    period: "forever",
    description: "Start building your personal profile page today. No credit card required.",
    icon: Zap,
    features: [
      { text: "1 profile section", included: true },
      { text: "Basic customization", included: true },
      { text: "Avatar & banner", included: true },
      { text: "Social links", included: true },
      { text: "Community discovery", included: true },
      { text: "Unlimited sections", included: false },
      { text: "All theme presets", included: false },
      { text: "Music player", included: false },
      { text: "Custom domain", included: false },
    ],
    cta: "Get started free",
    highlighted: false,
  },
  {
    id: "pro",
    name: "Pro",
    price: "$19",
    period: "/ month",
    description: "Full access to all templates, themes and advanced features.",
    icon: Crown,
    features: [
      { text: "Unlimited sections", included: true },
      { text: "All theme presets", included: true },
      { text: "Advanced customization", included: true },
      { text: "Music player", included: true },
      { text: "GitHub integration", included: true },
      { text: "Custom domain", included: true },
      { text: "Priority support", included: true },
      { text: "Analytics dashboard", included: true },
      { text: "Remove branding", included: true },
    ],
    cta: "Start Pro trial",
    highlighted: true,
  },
] as const;

const FAQS = [
  {
    q: "Can I switch plans at any time?",
    a: "Yes. Upgrade or downgrade whenever you want — changes take effect immediately and we prorate billing.",
  },
  {
    q: "Is there a free trial for Pro?",
    a: "Absolutely. Start a 14-day free trial of Pro with no credit card required.",
  },
  {
    q: "What happens if I cancel?",
    a: "Your profile stays live on the Free plan. You keep all your content — you just lose Pro-only features.",
  },
  {
    q: "Do you offer student discounts?",
    a: "Yes — email us with a valid .edu address and we'll apply 50% off Pro.",
  },
] as const;

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "Choose the plan that fits your profile. Free to start, Pro for full creative control.",
  alternates: { canonical: "/pricing" },
};

export default function PricingPage() {
  return (
    <section
      id="pricing"
      aria-labelledby="pricing-heading"
      className="relative isolate overflow-hidden"
    >
      {/* Background effects */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_18%_-10%,oklch(1_0_0_/_0.55),transparent_58%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-grain opacity-[0.06] mix-blend-multiply"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[600px] w-[600px] rounded-full bg-primary/[0.03] blur-3xl" />
      </div>

      <Container className="relative py-24 md:py-32">
        <div className="max-w-5xl mx-auto">
          {/* Hero */}
          <div className="mx-auto max-w-2xl text-center mb-16">
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-surface-raised px-4 py-1.5 text-xs font-medium text-muted-foreground mb-6">
              <Sparkles className="size-3.5 text-primary" aria-hidden="true" />
              Simple, transparent pricing
            </div>
            <h2
              id="pricing-heading"
              className="text-balance font-sans text-[clamp(2rem,4vw,3.5rem)] leading-[1.08] font-semibold tracking-[-0.02em] mb-4"
            >
              Pick your plan
            </h2>
            <p className="text-lg text-body-lg leading-relaxed text-muted-foreground max-w-2xl mx-auto">
              Start building your personal profile page today. Free to try, Pro
              for full creative control.
            </p>
          </div>

          {/* Plans */}
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 max-w-4xl mx-auto">
            {PLANS.map((plan) => {
              const PlanIcon = plan.icon;
              return (
                <SpotlightCard
                  key={plan.id}
                  theme={plan.highlighted ? "dark" : "light"}
                  spotlightColor={plan.highlighted ? "#ffffff" : "#18181b"}
                  intensity={plan.highlighted ? 0.15 : 0.08}
                  spotlightSize={400}
                  softness={0.75}
                  borderGlow={plan.highlighted ? 0.8 : 0.4}
                  proximity={100}
                  smoothing={0.3}
                  grain={0.08}
                  style={{ borderRadius: 24 }}
                  className={cn(
                    "relative flex flex-col p-8 sm:p-10 transition-all duration-300",
                    plan.highlighted
                      ? "ring-2 ring-primary/30 shadow-[0_0_40px_-12px_oklch(0.7_0.15_260_/_0.3)]"
                      : "hover:shadow-lg",
                  )}
                >
                  {/* Popular badge */}
                  {plan.highlighted ? (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-1 text-xs font-semibold text-primary-foreground shadow-lg">
                        <Crown className="size-3" aria-hidden="true" />
                        Most popular
                      </span>
                    </div>
                  ) : null}

                  {/* Plan header */}
                  <div className="flex items-start justify-between mb-6">
                    <div>
                      <div className="flex items-center gap-3 mb-2">
                        <div
                          className={cn(
                            "flex size-10 items-center justify-center rounded-xl",
                            plan.highlighted
                              ? "bg-primary/20 text-primary"
                              : "bg-surface-raised text-muted-foreground",
                          )}
                        >
                          <PlanIcon className="size-5" aria-hidden="true" />
                        </div>
                        <h3 className="font-sans text-2xl font-semibold tracking-[-0.01em]">
                          {plan.name}
                        </h3>
                      </div>
                      <p className="text-sm text-muted-foreground max-w-xs">
                        {plan.description}
                      </p>
                    </div>
                  </div>

                  {/* Price */}
                  <div className="mb-8">
                    <div className="flex items-baseline gap-1">
                      <span className="text-[clamp(2.5rem,5vw,3.5rem)] font-bold tracking-[-0.03em]">
                        {plan.price}
                      </span>
                      <span className="text-muted-foreground text-sm font-medium">
                        {plan.period}
                      </span>
                    </div>
                  </div>

                  {/* Features */}
                  <ul className="space-y-3 mb-8 flex-1">
                    {plan.features.map((feature) => (
                      <li
                        key={feature.text}
                        className={cn(
                          "flex items-center gap-3 text-sm",
                          feature.included
                            ? "text-foreground"
                            : "text-muted-foreground/50",
                        )}
                      >
                        {feature.included ? (
                          <span
                            className={cn(
                              "flex size-5 shrink-0 items-center justify-center rounded-full",
                              plan.highlighted
                                ? "bg-primary/20 text-primary"
                                : "bg-surface-raised text-muted-foreground",
                            )}
                          >
                            <Check className="size-3" aria-hidden="true" />
                          </span>
                        ) : (
                          <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-surface-raised/50 text-muted-foreground/30">
                            <X className="size-3" aria-hidden="true" />
                          </span>
                        )}
                        <span>{feature.text}</span>
                      </li>
                    ))}
                  </ul>

                  {/* CTA */}
                  <Link
                    href={`/create${plan.id === "pro" ? "?plan=pro" : ""}`}
                    className={cn(
                      buttonVariants({
                        size: "lg",
                        variant: plan.highlighted ? "default" : "outline",
                      }),
                      "w-full justify-center gap-2",
                      plan.highlighted &&
                        "shadow-[0_0_20px_-4px_oklch(0.7_0.15_260_/_0.4)]",
                    )}
                  >
                    {plan.cta}
                    <ArrowUpRight aria-hidden="true" className="size-4" />
                  </Link>
                </SpotlightCard>
              );
            })}
          </div>

          {/* Feature comparison */}
          <div className="mt-24">
            <div className="text-center mb-12">
              <h3 className="text-[clamp(1.5rem,3vw,2rem)] font-semibold tracking-[-0.02em] mb-3">
                Compare plans
              </h3>
              <p className="text-muted-foreground text-sm">
                Everything you need to know at a glance.
              </p>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-border bg-background">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left p-4 text-sm font-medium text-muted-foreground">
                      Feature
                    </th>
                    <th className="text-center p-4 text-sm font-medium text-muted-foreground">
                      Free
                    </th>
                    <th className="text-center p-4 text-sm font-medium text-primary">
                      Pro
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    { feature: "Profile sections", free: "1", pro: "Unlimited" },
                    { feature: "Theme presets", free: "3", pro: "All 8" },
                    { feature: "Custom accent color", free: "✓", pro: "✓" },
                    { feature: "Social links", free: "✓", pro: "✓" },
                    { feature: "Music player", free: "—", pro: "✓" },
                    { feature: "Custom domain", free: "—", pro: "✓" },
                    { feature: "GitHub integration", free: "—", pro: "✓" },
                    { feature: "Analytics", free: "—", pro: "✓" },
                    { feature: "Remove branding", free: "—", pro: "✓" },
                    { feature: "Priority support", free: "—", pro: "✓" },
                  ].map((row) => (
                    <tr
                      key={row.feature}
                      className="border-b border-border last:border-0 hover:bg-surface-raised/50 transition-colors"
                    >
                      <td className="p-4 text-sm">{row.feature}</td>
                      <td className="p-4 text-center text-sm text-muted-foreground">
                        {row.free}
                      </td>
                      <td className="p-4 text-center text-sm text-primary font-medium">
                        {row.pro}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* FAQ */}
          <div className="mt-24 max-w-3xl mx-auto">
            <div className="text-center mb-12">
              <h3 className="text-[clamp(1.5rem,3vw,2rem)] font-semibold tracking-[-0.02em] mb-3">
                Frequently asked questions
              </h3>
            </div>
            <div className="space-y-4">
              {FAQS.map((faq) => (
                <div
                  key={faq.q}
                  className="rounded-xl border border-border bg-background p-6 hover:bg-surface-raised/50 transition-colors"
                >
                  <h4 className="font-medium mb-2">{faq.q}</h4>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {faq.a}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Bottom CTA */}
          <div className="mt-24 text-center">
            <div className="rounded-2xl border border-border bg-surface-raised/50 p-10 sm:p-14">
              <h3 className="text-[clamp(1.5rem,3vw,2rem)] font-semibold tracking-[-0.02em] mb-3">
                Ready to build your profile?
              </h3>
              <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                Start free, upgrade when you need more. No credit card required.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                <Link
                  href="/create"
                  className={cn(
                    buttonVariants({ size: "lg", variant: "default" }),
                    "gap-2",
                  )}
                >
                  Get started free
                  <ArrowUpRight aria-hidden="true" className="size-4" />
                </Link>
                <Link
                  href="/templates"
                  className={cn(buttonVariants({ size: "lg", variant: "outline" }), "gap-2")}
                >
                  Browse templates
                  <ArrowUpRight aria-hidden="true" className="size-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}