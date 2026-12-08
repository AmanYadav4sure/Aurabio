import { DesignBlock, DesignSection } from "@/components/design/design-section";
import { profileAddress } from "@/lib/urls";
import { cn } from "@/lib/utils";

const colors = [
  { name: "Ink", token: "--background", className: "bg-background" },
  { name: "Surface", token: "--surface", className: "bg-surface" },
  {
    name: "Raised",
    token: "--surface-raised",
    className: "bg-surface-raised",
  },
  { name: "Card", token: "--card", className: "bg-card" },
  { name: "Silver", token: "--brand", className: "bg-brand" },
  { name: "Chrome", token: "--brand-bright", className: "bg-brand-bright" },
  { name: "Bone", token: "--paper", className: "bg-paper" },
  { name: "Graphite", token: "--muted", className: "bg-muted" },
  { name: "Rule", token: "--border", className: "bg-border" },
  { name: "Foreground", token: "--foreground", className: "bg-foreground" },
] as const;

const typeScale = [
  {
    label: "display-2xl",
    className:
      "font-display text-[clamp(3.25rem,6vw,5rem)] leading-[0.94] tracking-[-0.03em]",
    sample: "Own your presence.",
  },
  {
    label: "display-xl",
    className:
      "font-display text-[clamp(2.75rem,4.8vw,3.75rem)] leading-[0.98] tracking-[-0.025em]",
    sample: "A page that feels like you.",
  },
  {
    label: "heading-1",
    className: "font-display text-[clamp(2.25rem,3.4vw,3rem)] leading-[1.02]",
    sample: "Everything in one place.",
  },
  {
    label: "heading-2",
    className: "font-display text-[clamp(1.75rem,2.6vw,2.15rem)] leading-[1.08]",
    sample: "Section heading",
  },
  {
    label: "heading-3",
    className: "font-heading text-heading-3",
    sample: "Card or dialog heading",
  },
  {
    label: "heading-4",
    className: "font-heading text-heading-4",
    sample: "Compact heading",
  },
  {
    label: "body-lg",
    className: "text-body-lg text-muted-foreground",
    sample:
      "Long-form introduction copy sits at body-lg, with generous line height.",
  },
  {
    label: "body",
    className: "text-body",
    sample: "Default reading size for interface copy and descriptions.",
  },
  {
    label: "body-sm",
    className: "text-body-sm text-muted-foreground",
    sample: "Supporting text, field hints and dense interface labels.",
  },
  {
    label: "caption",
    className: "text-caption text-muted-foreground",
    sample: "Fine print and metadata.",
  },
  {
    label: "eyebrow",
    className: "text-eyebrow text-foreground uppercase",
    sample: "Section label",
  },
  {
    label: "mono",
    className: "font-mono text-caption text-muted-foreground",
    sample: profileAddress("nyx"),
  },
] as const;

const spacing = [
  { name: "space-1", className: "w-1", value: "4px" },
  { name: "space-2", className: "w-2", value: "8px" },
  { name: "space-4", className: "w-4", value: "16px" },
  { name: "space-6", className: "w-6", value: "24px" },
  { name: "space-8", className: "w-8", value: "32px" },
  { name: "space-12", className: "w-12", value: "48px" },
  { name: "space-16", className: "w-16", value: "64px" },
  { name: "space-24", className: "w-24", value: "96px" },
] as const;

const radii = [
  { label: "sm", className: "rounded-sm" },
  { label: "md", className: "rounded-md" },
  { label: "lg", className: "rounded-lg" },
  { label: "xl", className: "rounded-xl" },
  { label: "2xl", className: "rounded-2xl" },
  { label: "3xl", className: "rounded-3xl" },
] as const;

export function Foundations() {
  return (
    <DesignSection
      id="foundations"
      eyebrow="Foundations"
      title="Tokens before components."
      description="Color, type, spacing and depth are declared once in globals.css and consumed as semantic utilities. Changing a token changes the whole system."
    >
      <DesignBlock title="Semantic colors" hint="bg-* / text-*">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {colors.map((color) => (
            <div
              key={color.token}
              className="overflow-hidden rounded-xl border border-border-subtle bg-card"
            >
              <div className={cn("h-14", color.className)} />
              <div className="p-3">
                <p className="text-body-sm font-medium text-foreground">
                  {color.name}
                </p>
                <p className="mt-0.5 font-mono text-[10px] text-muted-foreground">
                  {color.token}
                </p>
              </div>
            </div>
          ))}
        </div>
      </DesignBlock>

      <DesignBlock title="Materials & glass" hint="chrome · silver · glass">
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="flex h-36 items-end rounded-2xl border border-border-subtle bg-brand-gradient p-4">
            <span className="font-mono text-[11px] text-primary-foreground">
              bg-brand-gradient
            </span>
          </div>
          <div className="flex h-36 items-end rounded-2xl border border-border-subtle bg-spectrum p-4">
            <span className="font-mono text-[11px] text-white/90">
              bg-spectrum
            </span>
          </div>
          <div className="flex h-36 items-end rounded-2xl border border-border-subtle bg-surface p-4">
            <span className="font-mono text-[11px] text-muted-foreground">
              bg-surface
            </span>
          </div>
          <div className="relative h-36 overflow-hidden rounded-2xl border border-border-subtle bg-aurora p-4">
            <div className="glass flex h-full items-end rounded-xl p-4">
              <span className="font-mono text-[11px] text-foreground">
                glass + bg-aurora
              </span>
            </div>
          </div>
        </div>
      </DesignBlock>

      <DesignBlock title="Type scale" hint="font-display · text-*">
        <div className="divide-y divide-border-subtle rounded-2xl border border-border-subtle bg-card">
          {typeScale.map((item) => (
            <div
              key={item.label}
              className="grid gap-2 px-5 py-4 sm:grid-cols-[7rem_minmax(0,1fr)] sm:items-baseline sm:gap-6"
            >
              <span className="font-mono text-[11px] text-muted-foreground">
                {item.label}
              </span>
              <p className={cn("text-balance", item.className)}>{item.sample}</p>
            </div>
          ))}
        </div>
      </DesignBlock>

      <div className="grid gap-10 lg:grid-cols-2">
        <DesignBlock title="Spacing" hint="--spacing-*">
          <div className="space-y-3 rounded-2xl border border-border-subtle bg-card p-5">
            {spacing.map((item) => (
              <div key={item.name} className="flex items-center gap-4">
                <span className="w-20 font-mono text-[11px] text-muted-foreground">
                  {item.name}
                </span>
                <span
                  className={cn(
                    "h-2 rounded-full bg-brand-gradient",
                    item.className,
                  )}
                />
                <span className="ml-auto font-mono text-[11px] text-muted-foreground">
                  {item.value}
                </span>
              </div>
            ))}
            <p className="border-t border-border-subtle pt-3 text-body-sm text-muted-foreground">
              Section rhythm uses <span className="font-mono">--spacing-section</span>{" "}
              and <span className="font-mono">--spacing-section-sm</span>.
            </p>
          </div>
        </DesignBlock>

        <DesignBlock title="Radius & depth" hint="--radius · --shadow-*">
          <div className="space-y-5 rounded-2xl border border-border-subtle bg-card p-5">
            <div className="flex flex-wrap gap-2">
              {radii.map((radius) => (
                <div
                  key={radius.label}
                  className={cn(
                    "flex size-14 items-center justify-center border border-border-strong bg-surface-raised font-mono text-[10px] text-muted-foreground",
                    radius.className,
                  )}
                >
                  {radius.label}
                </div>
              ))}
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="flex h-20 items-center justify-center rounded-xl bg-surface-raised shadow-glow">
                <span className="font-mono text-[11px] text-muted-foreground">
                  shadow-glow
                </span>
              </div>
              <div className="flex h-20 items-center justify-center rounded-xl bg-surface-raised shadow-lift">
                <span className="font-mono text-[11px] text-muted-foreground">
                  shadow-lift
                </span>
              </div>
            </div>
          </div>
        </DesignBlock>
      </div>
    </DesignSection>
  );
}
