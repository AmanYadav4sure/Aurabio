import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight, ChartBar, Check, GithubLogo, Globe, Headset, LinkSimple,
  PlayCircle, SquaresFour, Stack, User, X,
} from "@phosphor-icons/react/ssr";

import { HomeFinalCta } from "@/components/landing/home-final-cta";
import { Container } from "@/components/layout/container";
import { buttonVariants } from "@/components/ui/button";
import { siteConfig } from "@/config/site";
import { publicPageMetadata } from "@/lib/page-metadata";
import { PROFILE_TEMPLATES } from "@/lib/profile-document";
import { profileAddress } from "@/lib/urls";
import { cn } from "@/lib/utils";

import "./pricing.css";

const plans = [
  {
    id: "free", name: "Free", price: 0,
    description: "Everything to publish a clean, personal page.",
    href: "/create", action: "Start free",
  },
  {
    id: "pro", name: "Pro", price: 19,
    description: "More ways to design, connect and measure your pages.",
    href: "/create?plan=pro", action: "Get started",
  },
] as const;

type Plan = (typeof plans)[number];
type FeatureValue = boolean | { value: string; label: string };

// The existing pricing page describes the planned tiers. There is no
// billing or entitlement configuration behind these published figures yet.
const features = [
  { name: "Profile pages", icon: User, free: { value: "1", label: "1 profile page" }, pro: { value: "Unlimited", label: "Unlimited pages" } },
  { name: "Templates", icon: SquaresFour, free: { value: "3", label: "3 starter templates" }, pro: { value: `All ${PROFILE_TEMPLATES.length}`, label: `All ${PROFILE_TEMPLATES.length} templates` } },
  { name: "Social links", icon: LinkSimple, free: true, pro: true, proLabel: "Social links & widgets" },
  { name: "Music player", icon: PlayCircle, free: true, pro: true },
  { name: "Effects & backgrounds", icon: Stack, free: { value: "Basic", label: "Basic effects" }, pro: { value: "Advanced", label: "Advanced effects & backgrounds" } },
  { name: "GitHub repository cards", icon: GithubLogo, free: false, pro: true },
  { name: "Custom domain", icon: Globe, free: false, pro: true },
  { name: "Analytics dashboard", icon: ChartBar, free: false, pro: true },
  { name: "Priority support", icon: Headset, free: false, pro: true },
] satisfies { name: string; icon: typeof User; free: FeatureValue; pro: FeatureValue; proLabel?: string }[];

const questions = [
  { question: "Can I cancel anytime?", answer: "AuraBio currently offers free signup. Paid subscriptions and cancellation through the dashboard are not available yet." },
  { question: "Do I lose my profile if I downgrade?", answer: "Profiles and their content are managed in the dashboard. There is currently no paid plan to downgrade from." },
  { question: "Is there a free trial?", answer: "You can create an AuraBio profile for free without a credit card. A Pro trial is not available yet." },
  { question: "What payment methods do you accept?", answer: "AuraBio does not currently collect subscription payments. You can create your profile without entering payment details." },
];

export const metadata: Metadata = publicPageMetadata({
  title: "Pricing",
  description: `Start free with ${siteConfig.name}. Compare Free with the planned Pro tier for your links, work and music.`,
  alternates: { canonical: "/pricing" },
});

function Ribbon({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 500 175" fill="none" aria-hidden="true" focusable="false">
      <path d="M0 124C124 106 136 12 241 20c99 8 120 104 259 60v36c-151 54-179-54-274-53C135 65 115 150 0 166Z" fill="currentColor" opacity=".22" />
      <path d="M0 143C117 132 153 50 236 57c96 8 134 91 264 51" stroke="currentColor" strokeWidth="2" opacity=".45" />
      <path d="M0 151C112 149 168 65 245 78c89 15 134 79 255 38v11c-126 48-177-30-259-34C151 88 120 167 0 174Z" fill="currentColor" opacity=".15" />
    </svg>
  );
}

function PlanCard({ plan }: { plan: Plan }) {
  return (
    <article className="pricing-card" data-plan={plan.id} aria-labelledby={`pricing-${plan.id}`}>
      {plan.id === "pro" && <Ribbon className="pricing-card__ribbon" />}
      <div className="pricing-card__heading"><h2 id={`pricing-${plan.id}`}>{plan.name}</h2>{plan.id === "pro" && <span>Planned</span>}</div>
      <p className="pricing-card__description">{plan.description}</p>
      <p className="pricing-card__price"><strong>${plan.price}</strong><span>/ month</span></p>
      <ul className="pricing-card__features">
        {features.map((row) => {
          const value = row[plan.id];
          return (
            <li key={row.name} data-included={value !== false}>
              <span className="pricing-card__mark" aria-hidden="true">{value === false ? <X size={11} weight="bold" /> : <Check size={11} weight="bold" />}</span>
              {typeof value === "object" ? value.label : (plan.id === "pro" && row.proLabel) || row.name}
              {value === false && <span className="sr-only"> (unavailable)</span>}
            </li>
          );
        })}
      </ul>
      <div className="pricing-card__footer">
        <Link href={plan.href} prefetch={false} className={cn(buttonVariants({ size: "lg", variant: plan.id === "free" ? "outline" : "default" }), "pricing-card__action")}>
          {plan.action} <ArrowRight size={16} aria-hidden="true" />
        </Link>
        {plan.id === "pro" && <p className="pricing-card__note">Opens free signup. Paid subscriptions are not available yet.</p>}
      </div>
    </article>
  );
}

function ComparisonValue({ value }: { value: FeatureValue }) {
  if (typeof value === "object") return value.value;
  return value ? (
    <><Check className="pricing-table__check" size={16} weight="bold" aria-hidden="true" /><span className="sr-only">Included</span></>
  ) : (
    <><span aria-hidden="true" className="pricing-table__dash">—</span><span className="sr-only">Unavailable</span></>
  );
}

export default function PricingPage() {
  return (
    <div className="pricing-page">
      <section className="pricing-hero" aria-labelledby="pricing-heading">
        <Ribbon className="pricing-hero__ribbon pricing-hero__ribbon--left" />
        <Ribbon className="pricing-hero__ribbon pricing-hero__ribbon--right" />
        <Container>
          <h1 id="pricing-heading">One price.<br />Everything <em>you need.</em></h1>
          <p>Start free and build a page that works for you. Preview what’s planned for Pro below.</p>
          <span className="pricing-hero__address">{profileAddress("yourname")}</span>
        </Container>
      </section>

      <Container className="pricing-body">
        <div className="pricing-plans" aria-label="Plans">
          {plans.map((plan) => <PlanCard key={plan.id} plan={plan} />)}
        </div>
        <section className="pricing-section" aria-labelledby="pricing-compare">
          <header className="pricing-section__heading">
            <h2 id="pricing-compare">Compare plans</h2>
            <p>Everything you get, side by side, under the planned tiers.</p>
          </header>
          <div className="pricing-table">
            <table aria-labelledby="pricing-compare">
              <thead>
                <tr><th scope="col">Feature</th><th scope="col">Free</th><th scope="col">Pro <span>(planned)</span></th></tr>
              </thead>
              <tbody>
                {features.map(({ name, icon: Icon, free, pro }) => (
                  <tr key={name}>
                    <th scope="row"><span><Icon size={17} aria-hidden="true" />{name}</span></th>
                    <td><ComparisonValue value={free} /></td>
                    <td><ComparisonValue value={pro} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="pricing-section" aria-labelledby="pricing-faq">
          <header className="pricing-section__heading"><h2 id="pricing-faq">Frequently asked questions.</h2></header>
          <div className="pricing-questions">
            {questions.map(({ question, answer }) => (
              <details key={question}>
                <summary>{question}<span aria-hidden="true" /></summary>
                <div className="pricing-questions__answer"><p>{answer}</p></div>
              </details>
            ))}
          </div>
        </section>
      </Container>

      <HomeFinalCta heading="Your presence. Your rules." description="Start with a template or build something entirely your own." staticArtwork />
    </div>
  );
}
