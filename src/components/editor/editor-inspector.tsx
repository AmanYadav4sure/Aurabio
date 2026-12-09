"use client";

import Link from "next/link";
import { ArrowDown, ArrowUp, Check, ArrowSquareOut as ExternalLink, Plus, ArrowCounterClockwise as RotateCcw, Trash as Trash2 } from "@phosphor-icons/react/ssr";

import {
  DarkButton,
  DarkInput,
  FieldShell,
  SelectField,
  TextAreaField,
  TextField,
  ToggleField,
} from "@/components/dashboard/form-controls";
import { AssetUpload } from "@/components/dashboard/asset-upload";
import { ImageUpload } from "@/components/dashboard/image-upload";
import { SocialPlatformIcon } from "@/components/profile/social-platform-icon";
import {
  EDITOR_PANEL_LABELS,
  type EditorPanel,
} from "@/components/editor/editor-state";
import { siteConfig } from "@/config/site";
import { AVATAR_OPTIONS } from "@/lib/onboarding";
import {
  APPEARANCE_LAYOUTS,
  BACKGROUND_KINDS,
  PROFILE_TEMPLATES,
  WIDGET_KINDS,
  WIDGET_LABELS,
  FONT_CHOICES,
  PROFILE_CATEGORIES,
  MAX_SOCIALS,
  SECTION_KINDS,
  SOCIAL_DISPLAY_LAYOUTS,
  SOCIAL_PLATFORMS,
  THEME_PRESETS,
  categoryLabel,
  detectSocialPlatform,
  type BackgroundKind,
  type FontChoice,
  type ProfileCategory,
  type ProfileDocument,
  type ProfileSection,
  type ProfileSocialLink,
  type ProfileThemeState,
  type ProfileWidget,
  type SectionKind,
  type SocialDisplayLayout,
  type SocialPlatform,
  type ThemePreset,
  type TemplatePreset,
  type WidgetKind,
} from "@/lib/profile-document";
import { cn } from "@/lib/utils";

export type InspectorProps = {
  doc: ProfileDocument;
  panel: EditorPanel;
  onPatch: (patch: Partial<ProfileDocument>) => void;
  onTheme: (patch: Partial<ProfileThemeState>) => void;
  onApplyTemplate: (template: TemplatePreset) => void;
  onAddSocial: (platform?: SocialPlatform) => void;
  onSocial: (id: string, patch: Partial<ProfileSocialLink>) => void;
  onRemoveSocial: (id: string) => void;
  onMoveSocial: (id: string, direction: -1 | 1) => void;
  onResetTheme: () => void;
  onResetSections: () => void;
  onAddSection: () => void;
  onSection: (id: string, patch: Partial<ProfileSection>) => void;
  onRemoveSection: (id: string) => void;
  onMoveSection: (id: string, direction: -1 | 1) => void;
  onAddWidget: (kind: WidgetKind) => void;
  onWidget: (id: string, patch: Partial<ProfileWidget>) => void;
  onRemoveWidget: (id: string) => void;
  onAddMusic: () => void;
};

const PRESET_LABELS: Record<ThemePreset, string> = {
  noir: "Noir",
  paper: "Paper",
  slate: "Slate",
};

const FONT_LABELS: Record<FontChoice, string> = {
  sans: "Sans",
  serif: "Serif",
  mono: "Mono",
};

const ACCENTS = ["#ffffff", "#e8e3d5", "#cfd6df", "#e5c3a6", "#a8b5a0"];

const LABEL_LAYOUTS: Record<"vertical" | "grid" | "masonry", string> = {
  vertical: "Vertical",
  grid: "Grid",
  masonry: "Masonry",
};

const SOCIAL_LAYOUT_LABELS: Record<SocialDisplayLayout, string> = {
  horizontal: "Horizontal",
  grid: "Grid",
  vertical: "Vertical",
  masonry: "Masonry",
};

const BACKGROUND_LABELS: Record<BackgroundKind, string> = {
  preset: "Theme preset",
  solid: "Solid colour",
  gradient: "Gradient",
  image: "Image",
  video: "Video",
  animated: "Animated gradient",
};

function SectionHeading({ title, note }: { title: string; note?: string }) {
  return (
    <div className="mb-4 border-b border-white/8 pb-3">
      <h2 className="text-sm font-medium text-white">{title}</h2>
      {note ? <p className="mt-1 text-[11px] text-white/38">{note}</p> : null}
    </div>
  );
}

function OptionGrid<T extends string>({
  label,
  value,
  options,
  labels,
  onChange,
}: {
  label: string;
  value: T;
  options: readonly T[];
  labels: Record<T, string>;
  onChange: (value: T) => void;
}) {
  return (
    <FieldShell label={label}>
      <div className="grid grid-cols-3 gap-1.5">
        {options.map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={value === option}
            onClick={() => onChange(option)}
            className={cn(
              "flex items-center justify-center gap-1 rounded-lg border px-2 py-2 text-xs transition-colors",
              value === option
                ? "border-white/35 bg-white/12 text-white"
                : "border-white/10 bg-white/[0.03] text-white/55 hover:text-white",
            )}
          >
            {value === option ? <Check className="size-3" aria-hidden="true" /> : null}
            {labels[option]}
          </button>
        ))}
      </div>
    </FieldShell>
  );
}

export function EditorInspector(props: InspectorProps) {
  const { doc, panel } = props;

  return (
    <div>
      <SectionHeading
        title={EDITOR_PANEL_LABELS[panel]}
        note="Changes update the preview instantly and save automatically."
      />

      {panel === "profile" ? (
        <div className="space-y-4">
          <TextField
            label="Display name"
            value={doc.displayName}
            onChange={(displayName) => props.onPatch({ displayName })}
            maxLength={60}
          />
          <TextField
            label="Headline"
            value={doc.headline}
            onChange={(headline) => props.onPatch({ headline })}
            maxLength={80}
            placeholder="What you do in one line"
          />
          <TextAreaField
            label="Biography"
            value={doc.bio}
            onChange={(bio) => props.onPatch({ bio })}
            maxLength={280}
            placeholder="A short introduction"
          />
          <SelectField
            label="Category"
            value={doc.category}
            onChange={(category) =>
              props.onPatch({ category: category as ProfileCategory | "" })
            }
            options={[
              { value: "", label: "No category" },
              ...PROFILE_CATEGORIES.map((category) => ({
                value: category,
                label: categoryLabel(category),
              })),
            ]}
          />
          <div className="rounded-lg border border-white/8 bg-white/[0.025] px-3 py-2.5">
            <p className="text-[11px] text-white/38">Profile address</p>
            <p className="mt-0.5 truncate font-mono text-xs text-white/80">
              {siteConfig.profileDomain}/{doc.username || "your-handle"}
            </p>
            <Link
              href="/dashboard/profile"
              className="mt-1.5 inline-flex items-center gap-1 text-[11px] text-white/55 underline-offset-4 hover:text-white hover:underline"
            >
              Change handle in profile settings
              <ExternalLink className="size-3" aria-hidden="true" />
            </Link>
          </div>
          <ToggleField
            label="Visible on the web"
            hint="Turn this off to hide the page without deleting it."
            checked={doc.isVisible}
            onChange={(isVisible) => props.onPatch({ isVisible })}
          />
        </div>
      ) : null}

      {panel === "appearance" ? (
        <div className="space-y-4">
          <OptionGrid
            label="Theme"
            value={doc.theme.preset}
            options={THEME_PRESETS}
            labels={PRESET_LABELS}
            onChange={(preset) =>
              props.onTheme({ preset, background: preset })
            }
          />
          <OptionGrid
            label="Typeface"
            value={doc.theme.font}
            options={FONT_CHOICES}
            labels={FONT_LABELS}
            onChange={(font) => props.onTheme({ font })}
          />
          <FieldShell label="Accent">
            <div className="flex items-center gap-2">
              {ACCENTS.map((accent) => (
                <button
                  key={accent}
                  type="button"
                  aria-label={`Use ${accent}`}
                  aria-pressed={doc.theme.accent === accent}
                  onClick={() => props.onTheme({ accent })}
                  className={cn(
                    "size-7 rounded-md border transition-transform",
                    doc.theme.accent === accent
                      ? "scale-110 border-white/70"
                      : "border-white/15 hover:scale-105",
                  )}
                  style={{ backgroundColor: accent }}
                />
              ))}
              <input
                type="color"
                aria-label="Custom accent colour"
                value={doc.theme.accent}
                onChange={(event) => props.onTheme({ accent: event.target.value })}
                className="size-7 cursor-pointer rounded-md border border-white/15 bg-transparent"
              />
            </div>
          </FieldShell>
          <OptionGrid
            label="Layout"
            value={doc.theme.layout}
            options={APPEARANCE_LAYOUTS}
            labels={LABEL_LAYOUTS}
            onChange={(layout) => props.onTheme({ layout })}
          />
          <div className="mb-2">
            <p className="text-[10px] text-white/38 uppercase tracking-[0.1em] mb-1">Template</p>
            <select
              aria-label="Template"
              defaultValue=""
              onChange={(event) => {
                props.onApplyTemplate(event.target.value as TemplatePreset);
                event.target.value = "";
              }}
              className="w-full rounded-md border border-white/12 bg-white/[0.04] px-2.5 py-1.5 text-xs text-white outline-none"
            >
              <option value="" disabled className="bg-[#111113]">
                Choose a template
              </option>
              {PROFILE_TEMPLATES.map((template) => (
                <option key={template.id} value={template.id} className="bg-[#111113]">
                  {template.name}
                </option>
              ))}
            </select>
          </div>
          <FieldShell label="Text colour">
            <input
              type="color"
              aria-label="Text colour"
              value={doc.theme.textColor}
              onChange={(event) => props.onTheme({ textColor: event.target.value })}
              className="size-7 cursor-pointer rounded-md border border-white/15 bg-transparent"
            />
          </FieldShell>
          <FieldShell label="Card opacity">
            <div className="flex items-center gap-2">
              {[0.2, 0.4, 0.6, 0.8, 1.0].map((opacity) => (
                <button
                  key={opacity}
                  type="button"
                  aria-label={`Card opacity ${opacity}`}
                  aria-pressed={doc.theme.cardOpacity === opacity}
                  onClick={() => props.onTheme({ cardOpacity: opacity })}
                  className={cn(
                    "size-7 rounded-md border transition-transform",
                    doc.theme.cardOpacity === opacity
                      ? "scale-110 border-white/70"
                      : "border-white/10 bg-white/[0.03] text-white/55 hover:text-white",
                  )}
                  style={{ backgroundColor: `rgba(255,255,255,${opacity})` }}
                />
              ))}
            </div>
            <p className="text-[10px] leading-relaxed text-white/32">
              Controls card overlay opacity
            </p>
          </FieldShell>
          <FieldShell label="Blur behind cards">
            <div className="grid grid-cols-3 gap-1.5">
              {[0, 8, 16].map((blur) => (
                <button
                  key={blur}
                  type="button"
                  aria-pressed={doc.theme.effects.blur === blur}
                  onClick={() =>
                    props.onTheme({ effects: { ...doc.theme.effects, blur } })
                  }
                  className={cn(
                    "rounded-lg border px-2 py-2 text-xs transition-colors",
                    doc.theme.effects.blur === blur
                      ? "border-white/35 bg-white/12 text-white"
                      : "border-white/10 bg-white/[0.03] text-white/55 hover:text-white",
                  )}
                >
                  {blur === 0 ? "None" : `${blur}px`}
                </button>
              ))}
            </div>
          </FieldShell>
          <ToggleField
            label="Reduced motion"
            hint="Reduces animation motion on the page"
            checked={doc.theme.effects.reducedMotion}
            onChange={(reducedMotion) =>
              props.onTheme({ effects: { ...doc.theme.effects, reducedMotion } })
            }
          />
          <DarkButton onClick={props.onResetTheme} className="w-full">
            <RotateCcw className="size-3.5" aria-hidden="true" />
            Reset appearance to default
          </DarkButton>
        </div>
      ) : null}

      {panel === "background" ? (
        <div className="space-y-4">
          <OptionGrid
            label="Page background"
            value={doc.theme.background}
            options={THEME_PRESETS}
            labels={PRESET_LABELS}
            onChange={(background) => props.onTheme({ background })}
          />
          <p className="rounded-lg border border-white/8 bg-white/[0.025] px-3 py-2.5 text-[11px] leading-relaxed text-white/40">
            The theme preset sets the base palette and text colour. A custom
            background sits underneath your cards and respects reduced motion.
          </p>

          <FieldShell label="Background type">
            <select
              aria-label="Background type"
              value={doc.theme.backgroundKind}
              onChange={(event) =>
                props.onTheme({ backgroundKind: event.target.value as BackgroundKind })
              }
              className="h-8 w-full rounded-md border border-white/12 bg-white/[0.04] px-2 text-xs text-white outline-none"
            >
              {BACKGROUND_KINDS.map((kind) => (
                <option key={kind} value={kind} className="bg-[#111113]">
                  {BACKGROUND_LABELS[kind]}
                </option>
              ))}
            </select>
          </FieldShell>

          {doc.theme.backgroundKind === "solid" ? (
            <FieldShell label="Background colour">
              <input
                type="color"
                aria-label="Background colour"
                value={doc.theme.backgroundColor}
                onChange={(event) =>
                  props.onTheme({ backgroundColor: event.target.value })
                }
                className="size-7 cursor-pointer rounded-md border border-white/15 bg-transparent"
              />
            </FieldShell>
          ) : null}

          {doc.theme.backgroundKind === "gradient" ||
          doc.theme.backgroundKind === "animated" ? (
            <FieldShell label="Gradient colours">
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  aria-label="Gradient start"
                  value={doc.theme.gradientFrom}
                  onChange={(event) =>
                    props.onTheme({ gradientFrom: event.target.value })
                  }
                  className="size-7 cursor-pointer rounded-md border border-white/15 bg-transparent"
                />
                <input
                  type="color"
                  aria-label="Gradient end"
                  value={doc.theme.gradientTo}
                  onChange={(event) => props.onTheme({ gradientTo: event.target.value })}
                  className="size-7 cursor-pointer rounded-md border border-white/15 bg-transparent"
                />
                <span className="text-[10px] text-white/35">
                  135°, {doc.theme.backgroundKind === "animated" ? "slowly panning" : "static"}
                </span>
              </div>
            </FieldShell>
          ) : null}

          {doc.theme.backgroundKind === "image" ? (
            <>
              <AssetUpload
                kind="background-image"
                label="Upload background image"
                value={doc.theme.backgroundImageUrl}
                onChange={(backgroundImageUrl) =>
                  props.onTheme({ backgroundImageUrl })
                }
              />
              <FieldShell label="Background image URL">
                <DarkInput
                  aria-label="Background image URL"
                  value={doc.theme.backgroundImageUrl}
                  onChange={(event) =>
                    props.onTheme({ backgroundImageUrl: event.target.value })
                  }
                  placeholder="https:// or /api/media/..."
                />
                <p className="text-[10px] leading-relaxed text-white/32">
                  Only http(s) URLs and local uploads are accepted. There is no
                  server-side image compression, so upload something already
                  optimised.
                </p>
              </FieldShell>
            </>
          ) : null}

          {doc.theme.backgroundKind === "video" ? (
            <>
              <AssetUpload
                kind="background-video"
                label="Upload background video"
                value={doc.theme.backgroundVideoUrl}
                onChange={(backgroundVideoUrl) =>
                  props.onTheme({ backgroundVideoUrl })
                }
              />
              <FieldShell label="Background video URL">
                <DarkInput
                  aria-label="Background video URL"
                  value={doc.theme.backgroundVideoUrl}
                  onChange={(event) =>
                    props.onTheme({ backgroundVideoUrl: event.target.value })
                  }
                  placeholder="https://example.com/loop.mp4"
                />
                <p className="text-[10px] leading-relaxed text-white/32">
                  Muted, looping and paused when the visitor prefers reduced motion.
                  Keep clips short and under 16 MB.
                </p>
              </FieldShell>
            </>
          ) : null}

          {doc.theme.backgroundKind !== "preset" ? (
            <FieldShell label={`Dark overlay — ${Math.round(doc.theme.overlayOpacity * 100)}%`}>
              <input
                type="range"
                min={0}
                max={0.9}
                step={0.05}
                aria-label="Background overlay opacity"
                value={doc.theme.overlayOpacity}
                onChange={(event) =>
                  props.onTheme({ overlayOpacity: Number(event.target.value) })
                }
                className="w-full accent-white"
              />
            </FieldShell>
          ) : null}

          <ToggleField
            label="Floating particles"
            hint="A few accent dots drifting over the background; off when motion is reduced."
            checked={doc.theme.effects.particles}
            onChange={(particles) =>
              props.onTheme({ effects: { ...doc.theme.effects, particles } })
            }
          />
          <ToggleField
            label="Corner glow"
            hint="A soft light behind the header, from your accent colour."
            checked={doc.theme.effects.glow}
            onChange={(glow) =>
              props.onTheme({ effects: { ...doc.theme.effects, glow } })
            }
          />
          <ToggleField
            label="Grain"
            hint="A low-opacity film grain over the page."
            checked={doc.theme.effects.grain}
            onChange={(grain) =>
              props.onTheme({ effects: { ...doc.theme.effects, grain } })
            }
          />
        </div>
      ) : null}

      {panel === "media" ? (
        <div className="space-y-5">
          <div className="space-y-3">
            <ImageUpload
              kind="avatar"
              label="Avatar"
              value={doc.avatarUrl}
              onChange={(avatarUrl) => props.onPatch({ avatarUrl })}
            />
            <FieldShell label="Avatar URL">
              <DarkInput
                value={doc.avatarUrl}
                onChange={(event) => props.onPatch({ avatarUrl: event.target.value })}
                placeholder="https:// or /avatars/..."
              />
            </FieldShell>
            <div className="grid grid-cols-4 gap-1.5">
              {AVATAR_OPTIONS.map((option) => (
                <button
                  key={option.url}
                  type="button"
                  aria-label={`Use ${option.label}`}
                  aria-pressed={doc.avatarUrl === option.url}
                  onClick={() => props.onPatch({ avatarUrl: option.url })}
                  className={cn(
                    "overflow-hidden rounded-lg border transition-transform",
                    doc.avatarUrl === option.url
                      ? "scale-105 border-white/60"
                      : "border-white/10 hover:scale-105",
                  )}
                >
                  <img
                    src={option.url}
                    alt=""
                    className="aspect-square w-full object-cover"
                    loading="lazy"
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3 border-t border-white/8 pt-4">
            <ImageUpload
              kind="banner"
              label="Banner"
              value={doc.bannerUrl}
              onChange={(bannerUrl) => props.onPatch({ bannerUrl })}
            />
            <FieldShell label="Banner URL">
              <DarkInput
                value={doc.bannerUrl}
                onChange={(event) => props.onPatch({ bannerUrl: event.target.value })}
                placeholder="https:// or /api/media/..."
              />
            </FieldShell>
          </div>
        </div>
      ) : null}

      {panel === "socials" ? (
        <div className="space-y-3">
          <div>
            <p className="mb-2 text-[11px] font-medium text-white/65">Add a platform</p>
            <div className="grid grid-cols-3 gap-1.5">
              {SOCIAL_PLATFORMS.map((platform) => (
                <button
                  key={platform.id}
                  type="button"
                  disabled={doc.socials.length >= MAX_SOCIALS}
                  onClick={() => props.onAddSocial(platform.id)}
                  className="flex min-h-12 flex-col items-center justify-center gap-1 rounded-lg border border-white/10 bg-white/[0.025] px-2 text-[11px] text-white/65 hover:border-white/25 hover:bg-white/[0.06] hover:text-white disabled:opacity-30"
                >
                  <SocialPlatformIcon platform={platform.id} className="size-4" />
                  {platform.label}
                </button>
              ))}
            </div>
          </div>
          <OptionGrid
            label="Layout"
            value={doc.theme.socialLayout}
            options={SOCIAL_DISPLAY_LAYOUTS}
            labels={SOCIAL_LAYOUT_LABELS}
            onChange={(socialLayout) => props.onTheme({ socialLayout })}
          />
          {doc.socials.length === 0 ? (
            <p className="rounded-lg border border-dashed border-white/12 px-3 py-4 text-center text-[11px] text-white/38">
              No social links yet.
            </p>
          ) : null}

          {doc.socials.map((social, index) => (
            <div
              key={social.id}
              className="space-y-2 rounded-xl border border-white/10 bg-white/[0.025] p-3"
            >
              <div className="flex items-center gap-2">
                <select
                  aria-label="Platform"
                  value={social.platform}
                  onChange={(event) =>
                    props.onSocial(social.id, {
                      platform: event.target.value as SocialPlatform,
                    })
                  }
                  className="h-8 min-w-0 flex-1 rounded-md border border-white/12 bg-white/[0.04] px-2 text-xs text-white outline-none"
                >
                  {SOCIAL_PLATFORMS.map((platform) => (
                    <option
                      key={platform.id}
                      value={platform.id}
                      className="bg-[#111113]"
                    >
                      {platform.label}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  aria-label="Move link up"
                  disabled={index === 0}
                  onClick={() => props.onMoveSocial(social.id, -1)}
                  className="flex size-8 shrink-0 items-center justify-center rounded-md text-white/50 hover:bg-white/10 hover:text-white disabled:opacity-25"
                >
                  <ArrowUp className="size-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label="Move link down"
                  disabled={index === doc.socials.length - 1}
                  onClick={() => props.onMoveSocial(social.id, 1)}
                  className="flex size-8 shrink-0 items-center justify-center rounded-md text-white/50 hover:bg-white/10 hover:text-white disabled:opacity-25"
                >
                  <ArrowDown className="size-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label="Remove link"
                  onClick={() => props.onRemoveSocial(social.id)}
                  className="flex size-8 shrink-0 items-center justify-center rounded-md text-white/40 hover:bg-red-400/10 hover:text-red-200"
                >
                  <Trash2 className="size-3.5" aria-hidden="true" />
                </button>
              </div>
              <DarkInput
                aria-label="Link URL"
                value={social.url}
                onChange={(event) => {
                  const url = event.target.value;
                  const detected = detectSocialPlatform(url);
                  props.onSocial(social.id, {
                    url,
                    ...(detected && detected !== social.platform
                      ? { platform: detected }
                      : {}),
                  });
                }}
                placeholder="https://example.com/you"
              />
              <DarkInput
                aria-label="Link label"
                value={social.label}
                onChange={(event) =>
                  props.onSocial(social.id, { label: event.target.value })
                }
                placeholder="Optional label"
              />
              <ToggleField
                label="Show on page"
                checked={social.visible}
                onChange={(visible) => props.onSocial(social.id, { visible })}
              />
            </div>
          ))}

          <DarkButton onClick={() => props.onAddSocial()} disabled={doc.socials.length >= MAX_SOCIALS} className="w-full">
            <Plus className="size-3.5" aria-hidden="true" />
            Add social link
          </DarkButton>
          <p className="text-[10px] leading-relaxed text-white/32">
            Links must start with https:// or mailto:. Invalid addresses are
            dropped when the page is saved.
          </p>
        </div>
      ) : null}

      {panel === "music" ? <MusicPanel {...props} /> : null}

      {panel === "widgets" ? (
        <div className="space-y-3">
          {doc.widgets.filter((widget) => widget.kind !== "music").length === 0 ? (
            <p className="rounded-lg border border-dashed border-white/12 px-3 py-4 text-center text-[11px] text-white/38">
              No extra widgets yet.
            </p>
          ) : null}

          {doc.widgets
            .filter((widget) => widget.kind !== "music")
            .map((widget) => (
              <div
                key={widget.id}
                className="space-y-2 rounded-xl border border-white/10 bg-white/[0.025] p-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] tracking-[0.14em] text-white/40 uppercase">
                    {widget.kind}
                  </span>
                  <button
                    type="button"
                    aria-label="Remove widget"
                    onClick={() => props.onRemoveWidget(widget.id)}
                    className="flex size-7 items-center justify-center rounded-md text-white/40 hover:bg-red-400/10 hover:text-red-200"
                  >
                    <Trash2 className="size-3.5" aria-hidden="true" />
                  </button>
                </div>
                <DarkInput
                  aria-label="Widget title"
                  value={widget.config.title ?? ""}
                  onChange={(event) =>
                    props.onWidget(widget.id, {
                      config: { ...widget.config, title: event.target.value },
                    })
                  }
                  placeholder="Title"
                />
                <WidgetFields widget={widget} onWidget={props.onWidget} />
                <ToggleField
                  label="Show on page"
                  checked={widget.enabled}
                  onChange={(enabled) => props.onWidget(widget.id, { enabled })}
                />
              </div>
            ))}

          <p className="text-[10px] tracking-[0.12em] text-white/35 uppercase">
            Add a widget
          </p>
          <div className="grid grid-cols-2 gap-1.5">
            {WIDGET_KINDS.filter((kind) => kind !== "music").map((kind) => (
              <DarkButton key={kind} onClick={() => props.onAddWidget(kind)}>
                <Plus className="size-3.5" aria-hidden="true" />
                {WIDGET_LABELS[kind]}
              </DarkButton>
            ))}
          </div>
        </div>
      ) : null}

      {panel === "effects" ? (
        <div className="space-y-3">
          <ToggleField
            label="Corner glow"
            hint="Draws a soft light from the accent colour behind the header."
            checked={doc.theme.effects.glow}
            onChange={(glow) =>
              props.onTheme({ effects: { ...doc.theme.effects, glow } })
            }
          />
          <ToggleField
            label="Film grain"
            hint="Adds a subtle textured layer over the page background."
            checked={doc.theme.effects.grain}
            onChange={(grain) =>
              props.onTheme({ effects: { ...doc.theme.effects, grain } })
            }
          />
          <ToggleField
            label="Floating particles"
            hint="A few accent dots drifting over the page."
            checked={doc.theme.effects.particles}
            onChange={(particles) =>
              props.onTheme({ effects: { ...doc.theme.effects, particles } })
            }
          />
          <ToggleField
            label="Card tilt on hover"
            hint="Cards lean slightly toward the pointer. Ignored on touch screens."
            checked={doc.theme.effects.tilt}
            onChange={(tilt) => props.onTheme({ effects: { ...doc.theme.effects, tilt } })}
          />
          <ToggleField
            label="Cursor glow"
            hint="A soft accent light follows the pointer on devices with a mouse."
            checked={doc.theme.effects.cursorGlow}
            onChange={(cursorGlow) =>
              props.onTheme({ effects: { ...doc.theme.effects, cursorGlow } })
            }
          />
          <FieldShell label="Follower cursor">
            <select
              aria-label="Follower cursor style"
              value={doc.theme.effects.cursorStyle}
              onChange={(event) => props.onTheme({ effects: { ...doc.theme.effects, cursorStyle: event.target.value as ProfileThemeState["effects"]["cursorStyle"] } })}
              className="h-10 w-full rounded-md border border-white/12 bg-[#111113] px-3 text-xs text-white"
            >
              <option value="none">Off</option>
              <option value="dot">Accent dot</option>
              <option value="snowball">Snowball</option>
              <option value="pixel">Pixel face</option>
            </select>
          </FieldShell>
          <p className="rounded-lg border border-white/8 bg-white/[0.025] px-3 py-2.5 text-[11px] leading-relaxed text-white/40">
            Effects are safe, CSS-only layers plus one pointer listener. Custom CSS,
            HTML and scripts are never accepted, and reduced motion turns them off.
          </p>
        </div>
      ) : null}

      {panel === "advanced" ? (
        <div className="space-y-4">
          <ToggleField
            label="Visible on the web"
            hint="Hides the profile without deleting it."
            checked={doc.isVisible}
            onChange={(isVisible) => props.onPatch({ isVisible })}
          />

          <div className="rounded-lg border border-white/8 bg-white/[0.025] px-3 py-2.5">
            <p className="text-[11px] text-white/38">Publishing</p>
            <p className="mt-0.5 text-sm text-white/85">
              {doc.isPublished ? "Published" : "Draft"}
            </p>
            <Link
              href="/dashboard/profile"
              className="mt-1.5 inline-flex items-center gap-1 text-[11px] text-white/55 underline-offset-4 hover:text-white hover:underline"
            >
              Publish or unpublish
              <ExternalLink className="size-3" aria-hidden="true" />
            </Link>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-medium tracking-[0.08em] text-white/55 uppercase">
                Sections
              </p>
              <DarkButton onClick={props.onAddSection}>
                <Plus className="size-3" aria-hidden="true" />
                Add
              </DarkButton>
            </div>

            {doc.sections.length > 0 ? (
              <DarkButton onClick={props.onResetSections} className="w-full">
                <RotateCcw className="size-3" aria-hidden="true" />
                Reset sections
              </DarkButton>
            ) : null}

            {doc.sections.length === 0 ? (
              <p className="rounded-lg border border-dashed border-white/12 px-3 py-4 text-center text-[11px] text-white/38">
                No sections. Add one to show longer text on the page.
              </p>
            ) : null}

            {doc.sections.map((section, index) => (
              <div
                key={section.id}
                className="space-y-2 rounded-xl border border-white/10 bg-white/[0.025] p-3"
              >
                <div className="flex items-center gap-1.5">
                  <select
                    aria-label="Section type"
                    value={section.kind}
                    onChange={(event) =>
                      props.onSection(section.id, {
                        kind: event.target.value as SectionKind,
                      })
                    }
                    className="h-8 min-w-0 flex-1 rounded-md border border-white/12 bg-white/[0.04] px-2 text-xs text-white outline-none"
                  >
                    {SECTION_KINDS.map((kind) => (
                      <option key={kind} value={kind} className="bg-[#111113]">
                        {kind}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    aria-label="Move section up"
                    disabled={index === 0}
                    onClick={() => props.onMoveSection(section.id, -1)}
                    className="flex size-7 items-center justify-center rounded text-white/50 hover:bg-white/10 hover:text-white disabled:opacity-25"
                  >
                    <ArrowUp className="size-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label="Move section down"
                    disabled={index === doc.sections.length - 1}
                    onClick={() => props.onMoveSection(section.id, 1)}
                    className="flex size-7 items-center justify-center rounded text-white/50 hover:bg-white/10 hover:text-white disabled:opacity-25"
                  >
                    <ArrowDown className="size-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label="Remove section"
                    onClick={() => props.onRemoveSection(section.id)}
                    className="flex size-7 items-center justify-center rounded text-white/40 hover:bg-red-400/10 hover:text-red-200"
                  >
                    <Trash2 className="size-3.5" aria-hidden="true" />
                  </button>
                </div>
                <DarkInput
                  aria-label="Section title"
                  value={section.title}
                  onChange={(event) =>
                    props.onSection(section.id, { title: event.target.value })
                  }
                  placeholder="Title"
                />
                <textarea
                  aria-label="Section body"
                  value={section.body}
                  onChange={(event) =>
                    props.onSection(section.id, { body: event.target.value })
                  }
                  placeholder="Text"
                  className="min-h-16 w-full resize-y rounded-lg border border-white/12 bg-white/[0.04] px-2.5 py-2 text-xs text-white placeholder:text-white/32 outline-none focus:border-white/30"
                />
                <ToggleField
                  label="Show on page"
                  checked={section.visible}
                  onChange={(visible) => props.onSection(section.id, { visible })}
                />
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}

function WidgetFields({
  widget,
  onWidget,
}: {
  widget: ProfileWidget;
  onWidget: (id: string, patch: Partial<ProfileWidget>) => void;
}) {
  const set = (key: string, value: string) =>
    onWidget(widget.id, { config: { ...widget.config, [key]: value } });

  const hint = (text: string) => (
    <p className="text-[10px] leading-relaxed text-white/32">{text}</p>
  );

  switch (widget.kind) {
    case "text":
      return (
        <>
          <DarkInput
            aria-label="Widget text"
            value={widget.config.body ?? ""}
            onChange={(event) => set("body", event.target.value)}
            placeholder="Text"
          />
        </>
      );

    case "link":
      return (
        <DarkInput
          aria-label="Widget URL"
          value={widget.config.url ?? ""}
          onChange={(event) => set("url", event.target.value)}
          placeholder="https://example.com"
        />
      );

    case "gallery":
      return (
        <>
          <textarea
            aria-label="Gallery images"
            value={widget.config.images ?? ""}
            onChange={(event) => set("images", event.target.value)}
            placeholder={"One image URL per line\nhttps://..."}
            className="min-h-20 w-full resize-y rounded-lg border border-white/12 bg-white/[0.04] px-2.5 py-2 text-xs text-white placeholder:text-white/32 outline-none focus:border-white/30"
          />
          {hint("Up to six http(s) or uploaded images. Empty or invalid lines are dropped.")}
        </>
      );

    case "skills":
      return (
        <>
          <DarkInput
            aria-label="Skills"
            value={widget.config.items ?? ""}
            onChange={(event) => set("items", event.target.value)}
            placeholder="TypeScript, Figma, Writing"
          />
          {hint("Comma separated. The first twelve are shown.")}
        </>
      );

    case "projects":
      return (
        <>
          <textarea
            aria-label="Projects"
            value={widget.config.items ?? ""}
            onChange={(event) => set("items", event.target.value)}
            placeholder={"Project title|https://link\nAnother project"}
            className="min-h-20 w-full resize-y rounded-lg border border-white/12 bg-white/[0.04] px-2.5 py-2 text-xs text-white placeholder:text-white/32 outline-none focus:border-white/30"
          />
          {hint("One project per line. Add | and a URL to make the row a link.")}
        </>
      );

    case "github":
      return (
        <>
          <DarkInput
            aria-label="GitHub username"
            value={widget.config.username ?? ""}
            onChange={(event) => set("username", event.target.value)}
            placeholder="octocat"
          />
          <DarkInput
            aria-label="Repository count"
            type="number"
            value={widget.config.repos ?? "3"}
            onChange={(event) => set("repos", event.target.value)}
            placeholder="3"
          />
          {hint(
            "Public repositories only, read from the GitHub API and cached. OAuth connection is not configured yet.",
          )}
        </>
      );

    case "socials":
      return hint("Shows the visible social links, including their chosen layout.");

    case "views":
      return hint("Real view count from profile analytics; shows a dash before the first visit.");

    case "clock":
    case "date":
      return hint("Rendered in the visitor's own timezone and updated on the client.");

    default:
      return null;
  }
}

function MusicPanel(props: InspectorProps) {
  const music = props.doc.widgets.find((widget) => widget.kind === "music");

  if (!music) {
    return (
      <div className="space-y-3">
        <p className="rounded-lg border border-dashed border-white/12 px-3 py-4 text-center text-[11px] text-white/38">
          No music widget yet.
        </p>
        <DarkButton onClick={props.onAddMusic} className="w-full">
          <Plus className="size-3.5" aria-hidden="true" />
          Add music
        </DarkButton>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <DarkInput
        aria-label="Track title"
        value={music.config.title ?? ""}
        onChange={(event) =>
          props.onWidget(music.id, {
            config: { ...music.config, title: event.target.value },
          })
        }
        placeholder="Track title"
      />
      <DarkInput
        aria-label="Artist"
        value={music.config.artist ?? ""}
        onChange={(event) =>
          props.onWidget(music.id, {
            config: { ...music.config, artist: event.target.value },
          })
        }
        placeholder="Artist"
      />
      <AssetUpload
        kind="audio"
        label="Audio track"
        value={music.config.url ?? ""}
        onChange={(url) =>
          props.onWidget(music.id, { config: { ...music.config, url } })
        }
      />
      <DarkInput
        aria-label="Audio URL"
        value={music.config.url ?? ""}
        onChange={(event) =>
          props.onWidget(music.id, {
            config: { ...music.config, url: event.target.value },
          })
        }
        placeholder="https://... or upload above"
      />
      <AssetUpload
        kind="cover"
        label="Cover artwork"
        value={music.config.coverArt ?? ""}
        onChange={(coverArt) =>
          props.onWidget(music.id, { config: { ...music.config, coverArt } })
        }
      />
      <ToggleField
        label="Show on page"
        checked={music.enabled}
        onChange={(enabled) => props.onWidget(music.id, { enabled })}
      />
      <p className="text-[10px] leading-relaxed text-white/32">
        Only upload audio you have the rights to share. Playback starts only when
        the visitor presses play, and a broken or removed file is reported inside
        the player instead of failing silently.
      </p>
    </div>
  );
}
