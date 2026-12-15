"use client";

import Link from "next/link";
import { ArrowRight, Desktop, DeviceMobile } from "@phosphor-icons/react/ssr";
import { LayoutGroup, motion, useInView, useReducedMotion } from "motion/react";
import { memo, useRef, useState } from "react";

import { Container } from "@/components/layout/container";
import { ProfileRenderer } from "@/components/profile/profile-renderer";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { PROFILE_TEMPLATES, TEMPLATE_AUDIENCES, type TemplateAudience, type TemplateDefinition } from "@/lib/profile-document";
import { templateEditorHref } from "@/lib/template-intent";
import { featureDemoTrack } from "./features-demo-data";
import { heroTemplateDemo, templateDemo } from "./template-demo";

import "./template-showcase.css";

const categories = TEMPLATE_AUDIENCES.filter((category) => PROFILE_TEMPLATES.some((template) => template.audience === category));
const exampleByTemplate = {
  "void-bloom": 0, "solar-flare": 0, "chrome-orbit": 1, "electric-storm": 4,
  "minimal-dark": 2, "neon-cyber": 0, developer: 2, "creative-designer": 3,
  "content-creator": 0, gaming: 1, "glass-profile": 2, "elegant-minimal": 3,
} as const;

function createTemplatePreview(template: TemplateDefinition) {
  if (template.id === "summit" || template.id === "backstage" || template.id === "canyon") {
    return heroTemplateDemo(template.id);
  }
  const preview = templateDemo(exampleByTemplate[template.id], template.id, 2);
  return {
    ...preview,
    widgets: template.id === "void-bloom"
      ? preview.widgets.map((widget) => ({
        ...widget, config: { ...widget.config, coverArt: preview.avatarUrl },
      }))
      : [],
    theme: { ...preview.theme, effects: { ...preview.theme.effects, reducedMotion: true } },
  };
}

const featured = ["summit", "backstage", "canyon"];
const catalog = [...PROFILE_TEMPLATES].sort((a, b) => Number(featured.includes(b.id)) - Number(featured.includes(a.id)));
const previews = new Map(catalog.map((template) => [template.id, createTemplatePreview(template)]));

const TemplateCard = memo(function TemplateCard({ template }: { template: TemplateDefinition }) {
  const visual = useRef<HTMLDivElement>(null);
  const near = useInView(visual, { once: true, margin: "650px" });
  const reduce = useReducedMotion();
  const [mobile, setMobile] = useState(false);
  const document = previews.get(template.id)!;
  const href = templateEditorHref(template.id);

  return (
    <li className="templates-card">
      <div ref={visual} className="templates-card__visual" style={{ backgroundColor: document.theme.backgroundColor }} aria-hidden="true" inert>
        {near && <ProfileRenderer document={document} interactive={false} compact className="templates-card__profile" />}
      </div>
      <div className="templates-card__details">
        <h3>{template.name}</h3>
        <p>{template.description}</p>
        <div className="templates-card__actions">
          <Dialog>
            <DialogTrigger className="templates-button" aria-label={`Preview ${template.name}`}>Preview</DialogTrigger>
            <DialogContent className="templates-dialog motion-reduce:animate-none">
              <div className="templates-dialog__heading">
                <DialogTitle>{template.name}</DialogTitle>
                <DialogDescription>{template.description}</DialogDescription>
              </div>
              <div className="templates-dialog__devices" role="group" aria-label="Preview width">
                <button type="button" aria-pressed={!mobile} onClick={() => setMobile(false)}><Desktop size={16} aria-hidden="true" />Desktop</button>
                <button type="button" aria-pressed={mobile} onClick={() => setMobile(true)}><DeviceMobile size={16} aria-hidden="true" />Mobile</button>
              </div>
              <div className="templates-dialog__stage">
                <motion.div className="templates-dialog__visual" initial={false} animate={{ maxWidth: mobile ? 350 : 780 }} transition={{ duration: reduce ? 0 : .24 }}>
                  <ProfileRenderer document={document} fullPage showMilestones={false} trackInteractions={false} previewTrackSource={template.id === "void-bloom" ? featureDemoTrack.url : undefined} />
                </motion.div>
              </div>
              <Link className="templates-button templates-button--primary" href={href} prefetch={false}>Use this template <ArrowRight size={16} aria-hidden="true" /></Link>
            </DialogContent>
          </Dialog>
          <Link className="templates-button templates-button--primary" href={href} prefetch={false} aria-label={`Use this template: ${template.name}`}>Use this template <ArrowRight size={14} aria-hidden="true" /></Link>
        </div>
      </div>
    </li>
  );
});

export function TemplateShowcase() {
  const [category, setCategory] = useState<TemplateAudience | "All">("All");
  const reduce = useReducedMotion();
  const filtered = category === "All" ? catalog : catalog.filter((template) => template.audience === category);

  return (
    <section id="gallery" aria-labelledby="template-catalog-heading" className="templates-section templates-market">
      <Container>
        <div className="templates-catalog__heading">
          <h2 id="template-catalog-heading">{PROFILE_TEMPLATES.length} templates. Find <em>your look.</em></h2>
          <div className="templates-filters" role="group" aria-label="Filter templates">
            <LayoutGroup id="template-categories">
              {(["All", ...categories] as const).map((option) => (
                <button key={option} type="button" aria-pressed={option === category} onClick={() => setCategory(option)}>
                  {option === category && (
                    <motion.span className="templates-filters__indicator" layoutId={reduce ? undefined : "selected"} transition={{ duration: .2 }} aria-hidden="true" />
                  )}
                  <span>{option}</span>
                </button>
              ))}
            </LayoutGroup>
          </div>
        </div>
        <p className="sr-only" role="status">{filtered.length} {filtered.length === 1 ? "template" : "templates"} shown</p>
        <ul className="templates-catalog">
          {filtered.map((template) => <TemplateCard key={template.id} template={template} />)}
        </ul>
      </Container>
    </section>
  );
}
