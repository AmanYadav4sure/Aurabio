import Link from "next/link";

import { ProfileRenderer } from "@/components/profile/profile-renderer";
import { buttonVariants } from "@/components/ui/button";
import {
  PROFILE_TEMPLATES,
  createEmptyProfileDocument,
  type TemplateDefinition,
} from "@/lib/profile-document";
import { cn } from "@/lib/utils";

const SPECIMEN = {
  username: "template",
  displayName: "Your Name",
  headline: "Designer and builder",
  bio: "A short introduction that shows how this template sets type, colour and spacing.",
  category: "designer" as const,
};

function previewDocument(template: TemplateDefinition) {
  const base = createEmptyProfileDocument();
  return {
    ...base,
    ...SPECIMEN,
    theme: {
      ...base.theme,
      ...template.theme,
      effects: { ...base.theme.effects, ...(template.theme.effects ?? {}) },
    },
    socials: (
      [
        ["github", "github"],
        ["x", "x"],
        ["website", "website"],
      ] as const
    ).map(([platform, slug], position) => ({
      id: `${platform}-preview`,
      platform,
      url: `https://${slug}.example.com`,
      label: "",
      position,
      visible: true,
    })),
    sections: [
      {
        id: "about-preview",
        kind: "about" as const,
        title: "About",
        body: "Section cards inherit this template's colour, type and card treatment.",
        position: 0,
        visible: true,
      },
    ],
  };
}

/** All eight templates, rendered by the same component the live profile uses. */
export function TemplateShowcase() {
  return (
    <section
      aria-label="All profile templates"
      className="mx-auto w-full max-w-6xl px-5 py-16 md:px-8"
    >
      <div className="mb-8 flex flex-col gap-1">
        <p className="font-mono text-[1rem] tracking-[0.08em] text-muted-foreground uppercase">
          Every template
        </p>
        <h2 className="text-2xl font-semibold tracking-[-0.02em] text-foreground md:text-3xl">
          Eight templates. Free on every plan.
        </h2>
      </div>

      <ul className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
        {PROFILE_TEMPLATES.map((template) => (
          <li
            key={template.id}
            className="flex flex-col overflow-hidden rounded-xl border border-border bg-background"
          >
            <div className="pointer-events-none h-52 overflow-hidden border-b border-border sm:h-72">
              <div className="h-full origin-top scale-[0.7] sm:scale-[0.86]">
                <ProfileRenderer
                  document={previewDocument(template)}
                  interactive={false}
                />
              </div>
            </div>
            <div className="flex flex-1 flex-col gap-1.5 p-3 sm:p-4">
              <h3 className="text-sm font-medium text-foreground">{template.name}</h3>
              <p className="text-xs leading-relaxed text-muted-foreground">
                {template.description}
              </p>
            </div>
          </li>
        ))}
      </ul>

      <div className="mt-8">
        <Link
          href="/create"
          className={cn(
            buttonVariants({ size: "xl" }),
            "min-h-11 rounded-lg bg-primary px-7 font-mono text-sm text-primary-foreground hover:bg-primary/90",
          )}
        >
          Start with a template
        </Link>
      </div>
    </section>
  );
}
