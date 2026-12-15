"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, MagnifyingGlass as Search, Sparkle as Sparkles, Star, Trash as Trash2, ShareNetwork as Share2, Download, Upload } from "@phosphor-icons/react/ssr";
import { toast } from "sonner";

import {
  applyProfileTemplateAction,
  applySavedDesignAction,
  removeSavedDesignAction,
  saveCurrentDesignAction,
  importDesignAction,
  setTemplateFavoriteAction,
} from "@/app/dashboard/(panel)/templates/actions";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ProfileRenderer } from "@/components/profile/profile-renderer";
import {
  PROFILE_TEMPLATES,
  applyTemplate,
  normalizeProfileDocument,
  type ProfileDocument,
  type TemplatePreset,
} from "@/lib/profile-document";
import type { SavedProfileTemplate, TemplateActivity } from "@/lib/services/template-service";

const GROUPS = ["All", "Minimal", "Creative", "Tech", "Gaming"] as const;
type Group = (typeof GROUPS)[number];

const TEMPLATE_GROUPS: Record<TemplatePreset, Group> = {
  summit: "Tech",
  backstage: "Creative",
  canyon: "Creative",
  "void-bloom": "Creative",
  "solar-flare": "Gaming",
  "chrome-orbit": "Tech",
  "electric-storm": "Gaming",
  "minimal-dark": "Minimal",
  "neon-cyber": "Tech",
  developer: "Tech",
  "creative-designer": "Creative",
  "content-creator": "Creative",
  gaming: "Gaming",
  "glass-profile": "Creative",
  "elegant-minimal": "Minimal",
};

type LibraryView = "library" | "favorites" | "recent" | "mine";
const VIEWS: Array<{ id: LibraryView; label: string }> = [
  { id: "library", label: "Library" },
  { id: "favorites", label: "Favorites" },
  { id: "recent", label: "Recently used" },
  { id: "mine", label: "My designs" },
];

export function TemplateLibrary({
  document,
  saved,
  activity,
  initialSelected,
}: {
  document: ProfileDocument;
  saved: SavedProfileTemplate[];
  activity: TemplateActivity[];
  initialSelected?: TemplatePreset;
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState<Group>("All");
  const [view, setView] = useState<LibraryView>("library");
  const [designName, setDesignName] = useState("");
  const [selected, setSelected] = useState<TemplatePreset | null>(initialSelected ?? null);
  const [selectedCustom, setSelectedCustom] = useState<string | null>(null);
  const [applying, setApplying] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const activityMap = new Map(activity.map((row) => [row.template_id, row]));

  const filtered = PROFILE_TEMPLATES.filter((template) => {
    const matchesGroup = group === "All" || TEMPLATE_GROUPS[template.id] === group;
    const needle = query.trim().toLowerCase();
    const state = activityMap.get(template.id);
    const matchesView = view === "library" ||
      (view === "favorites" && state?.is_favorite) ||
      (view === "recent" && state?.last_used_at);
    return Boolean(matchesView &&
      matchesGroup &&
      (!needle || `${template.name} ${template.description} ${TEMPLATE_GROUPS[template.id]}`.toLowerCase().includes(needle))
    );
  }).sort((a, b) => view === "recent"
    ? (activityMap.get(b.id)?.last_used_at ?? "").localeCompare(activityMap.get(a.id)?.last_used_at ?? "")
    : 0);
  const filteredSaved = saved.filter((template) => {
    const state = activityMap.get(`custom:${template.id}`);
    return (
      (view === "mine" || (view === "favorites" && state?.is_favorite) || (view === "recent" && state?.last_used_at)) &&
      (!query.trim() || template.name.toLowerCase().includes(query.trim().toLowerCase()))
    );
  }).sort((a, b) => view === "recent"
    ? (activityMap.get(`custom:${b.id}`)?.last_used_at ?? "").localeCompare(activityMap.get(`custom:${a.id}`)?.last_used_at ?? "")
    : 0);
  const chosen = PROFILE_TEMPLATES.find((template) => template.id === selected);
  const chosenCustom = saved.find((template) => template.id === selectedCustom);

  async function apply(id: TemplatePreset) {
    if (applying) return;
    setApplying(id);
    try {
      await applyProfileTemplateAction(id);
      toast.success("Template applied to your draft");
      router.push("/dashboard/editor?panel=appearance");
    } catch {
      toast.error("Could not apply the template. Try again.");
      setApplying(null);
    }
  }

  async function applyCustom(id: string) {
    if (applying) return;
    setApplying(id);
    try {
      await applySavedDesignAction(id);
      toast.success("Design applied to your draft");
      router.push("/dashboard/editor?panel=appearance");
    } catch {
      toast.error("Could not apply the design. Try again.");
      setApplying(null);
    }
  }

  async function favorite(id: string, next: boolean) {
    try {
      await setTemplateFavoriteAction(id, next);
      router.refresh();
    } catch {
      toast.error("Could not update favorites.");
    }
  }

  async function saveDesign() {
    if (busy) return;
    setBusy(true);
    try {
      await saveCurrentDesignAction(designName);
      setDesignName("");
      setView("mine");
      router.refresh();
      toast.success("Your design was saved");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save your design.");
    } finally {
      setBusy(false);
    }
  }

  async function importDesign(file: File) {
    if (file.size > 16_000) { toast.error("Template file is too large."); return; }
    try {
      const data = JSON.parse(await file.text()) as { name?: string; theme?: unknown };
      await importDesignAction(data.name ?? file.name.replace(/\.json$/i, ""), data.theme);
      router.refresh();
      toast.success("Template uploaded to My designs");
    } catch {
      toast.error("Could not import this template JSON.");
    }
  }

  async function shareDesign(template: SavedProfileTemplate) {
    const data = encodeURIComponent(JSON.stringify({ name: template.name, theme: template.theme }));
    await navigator.clipboard.writeText(`${window.location.origin}/templates/shared?data=${data}`);
    toast.success("Share link copied");
  }

  function downloadDesign(template: SavedProfileTemplate) {
    const file = new Blob([JSON.stringify({ name: template.name, theme: template.theme }, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(file);
    const link = globalThis.document.createElement("a");
    link.href = url;
    link.download = `${template.name.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "aurabio"}.json`;
    link.click();
    URL.revokeObjectURL(url);
  }

  async function removeCustom(id: string) {
    if (!window.confirm("Remove this saved design? Your current profile will stay as it is.")) return;
    try {
      await removeSavedDesignAction(id);
      router.refresh();
      toast.success("Saved design removed");
    } catch {
      toast.error("Could not remove the design.");
    }
  }

  return (
    <div className="space-y-6">
      <header>
        <p className="font-mono text-[10px] tracking-[0.18em] text-white/40 uppercase">Templates</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-white md:text-3xl">
          Start with a finish. Make it yours.
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-white/55">
          Preview each finish with your own content. Applying one changes appearance only; your links,
          writing, and uploads stay in place. Your public page updates when you publish.
        </p>
      </header>

      <nav className="flex flex-wrap gap-2 border-b border-white/10 pb-3" aria-label="Template views">
        {VIEWS.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-current={view === item.id ? "page" : undefined}
            onClick={() => { setView(item.id); setGroup("All"); }}
            className={`rounded-lg px-3 py-2 text-xs transition-colors ${view === item.id ? "bg-white text-black" : "text-white/55 hover:bg-white/[0.06] hover:text-white"}`}
          >
            {item.label}
          </button>
        ))}
      </nav>

      <form
        onSubmit={(event) => { event.preventDefault(); void saveDesign(); }}
        className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-white/[0.025] p-4 sm:flex-row sm:items-end"
      >
        <label className="flex-1 space-y-1.5 text-xs text-white/55">
          <span>Save your current design</span>
          <input
            value={designName}
            onChange={(event) => setDesignName(event.target.value)}
            minLength={2}
            maxLength={50}
            required
            placeholder="Give this look a name"
            className="h-10 w-full rounded-lg border border-white/12 bg-white/[0.035] px-3 text-sm text-white outline-none placeholder:text-white/35 focus:border-white/35"
          />
        </label>
        <button type="submit" disabled={busy || saved.length >= 12} className="h-10 rounded-lg bg-white px-4 text-xs font-medium text-black hover:bg-white/90 disabled:opacity-40">
          {busy ? "Saving…" : "Save design"}
        </button>
        <p className="text-[11px] text-white/35 sm:max-w-28">{saved.length}/12 saved. Private to your account.</p>
      </form>
      <label className="flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-white/20 px-4 text-xs text-white/70 hover:border-white/40 hover:text-white">
        <Upload className="size-4" aria-hidden="true" /> Upload a template JSON
        <input type="file" accept=".json,application/json" className="sr-only" onChange={(event) => { const file = event.target.files?.[0]; if (file) void importDesign(file); event.target.value = ""; }} />
      </label>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search aria-hidden="true" className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-white/40" />
          <input
            type="search"
            aria-label="Search templates"
            placeholder="Search templates"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="h-10 w-full rounded-lg border border-white/12 bg-white/[0.035] pl-9 pr-3 text-sm text-white outline-none placeholder:text-white/35 focus:border-white/35"
          />
        </div>
        <p className="font-mono text-[11px] text-white/40">{filtered.length + filteredSaved.length} shown</p>
      </div>

      {view === "library" ? <div className="flex flex-wrap gap-2" aria-label="Template categories">
        {GROUPS.map((item) => (
          <button
            key={item}
            type="button"
            aria-pressed={group === item}
            onClick={() => setGroup(item)}
            className={`rounded-full border px-3.5 py-1.5 text-xs transition-colors ${
              group === item
                ? "border-white bg-white text-black"
                : "border-white/12 bg-white/[0.035] text-white/60 hover:border-white/30 hover:text-white"
            }`}
          >
            {item}
          </button>
        ))}
      </div> : null}

      {filtered.length === 0 && filteredSaved.length === 0 ? (
        <p className="rounded-2xl border border-white/10 bg-white/[0.025] p-8 text-sm text-white/55">
          {view === "mine" ? "No saved designs yet. Save your current look above." :
            view === "favorites" ? "No favorites yet. Star a template in the library." :
              view === "recent" ? "No templates used yet." : "No templates match that search."}
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((template) => {
            const preview = applyTemplate(document, template.id);
            const dark = preview.theme.preset !== "paper";
            const background = dark ? "#101114" : "#f4f1eb";
            const foreground = dark ? "#f7f7f7" : "#17150f";
            return (
              <article key={template.id} className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.025]">
                <div
                  className="relative flex h-52 flex-col items-center justify-center gap-2 overflow-hidden p-5 text-center"
                  style={{ backgroundColor: background, color: foreground }}
                >
                  <div
                    aria-hidden="true"
                    className="absolute -right-10 -top-12 size-40 rounded-full opacity-30 blur-3xl"
                    style={{ backgroundColor: preview.theme.accent }}
                  />
                  <div
                    className="relative grid size-12 place-items-center rounded-full border text-lg font-semibold"
                    style={{ borderColor: preview.theme.accent, color: preview.theme.accent }}
                  >
                    {(document.displayName || "A").slice(0, 1).toUpperCase()}
                  </div>
                  <strong className="relative text-sm">{document.displayName || "Your name"}</strong>
                  <span className="relative font-mono text-[10px] opacity-60">@{document.username || "yourname"}</span>
                  <div className="relative mt-2 grid w-full max-w-44 gap-1.5">
                    {["Your work", "Your links"].map((label) => (
                      <span
                        key={label}
                        className="rounded-md border px-3 py-1.5 text-[10px]"
                        style={{ borderColor: `${preview.theme.accent}66` }}
                      >
                        {label}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="space-y-3 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="text-sm font-medium text-white">{template.name}</h2>
                      <p className="mt-1 text-xs leading-5 text-white/45">{template.description}</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <span className="rounded-full border border-white/10 px-2 py-0.5 font-mono text-[10px] text-white/45">
                        {TEMPLATE_GROUPS[template.id]}
                      </span>
                      <button
                        type="button"
                        aria-label={`${activityMap.get(template.id)?.is_favorite ? "Remove" : "Add"} ${template.name} ${activityMap.get(template.id)?.is_favorite ? "from" : "to"} favorites`}
                        aria-pressed={Boolean(activityMap.get(template.id)?.is_favorite)}
                        onClick={() => void favorite(template.id, !activityMap.get(template.id)?.is_favorite)}
                        className="grid size-7 place-items-center rounded-md text-white/50 hover:bg-white/10 hover:text-white"
                      >
                        <Star className="size-3.5" fill={activityMap.get(template.id)?.is_favorite ? "currentColor" : "none"} aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setSelected(template.id)}
                      className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg border border-white/12 text-xs text-white/75 hover:bg-white/[0.06]"
                    >
                      <Eye className="size-3.5" aria-hidden="true" /> Preview
                    </button>
                    <button
                      type="button"
                      disabled={applying !== null}
                      onClick={() => setSelected(template.id)}
                      className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg bg-white text-xs font-medium text-black hover:bg-white/90 disabled:opacity-50"
                    >
                      <Sparkles className="size-3.5" aria-hidden="true" />
                      {applying === template.id ? "Applying…" : "Use template"}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
          {filteredSaved.map((template) => {
            const preview = normalizeProfileDocument({ ...document, theme: template.theme });
            const key = `custom:${template.id}`;
            const favorited = Boolean(activityMap.get(key)?.is_favorite);
            return (
              <article key={key} className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.025]">
                <div
                  className="relative flex h-52 flex-col items-center justify-center gap-2 overflow-hidden p-5 text-center"
                  style={{ backgroundColor: preview.theme.preset === "paper" ? "#f4f1eb" : "#101114", color: preview.theme.preset === "paper" ? "#17150f" : "#f7f7f7" }}
                >
                  <div aria-hidden="true" className="absolute -right-10 -top-12 size-40 rounded-full opacity-30 blur-3xl" style={{ backgroundColor: preview.theme.accent }} />
                  <div className="relative grid size-12 place-items-center rounded-full border text-lg font-semibold" style={{ borderColor: preview.theme.accent, color: preview.theme.accent }}>
                    {(document.displayName || "A").slice(0, 1).toUpperCase()}
                  </div>
                  <strong className="relative text-sm">{document.displayName || "Your name"}</strong>
                  <span className="relative font-mono text-[10px] opacity-60">@{document.username || "yourname"}</span>
                  <span className="relative mt-3 rounded-md border px-4 py-2 text-[10px]" style={{ borderColor: `${preview.theme.accent}66` }}>Your design</span>
                </div>
                <div className="space-y-3 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <h2 className="text-sm font-medium text-white">{template.name}</h2>
                      <p className="mt-1 text-xs text-white/45">Saved from your profile</p>
                    </div>
                    <button
                      type="button"
                      aria-label={`${favorited ? "Remove" : "Add"} ${template.name} ${favorited ? "from" : "to"} favorites`}
                      aria-pressed={favorited}
                      onClick={() => void favorite(key, !favorited)}
                      className="grid size-8 place-items-center rounded-md text-white/50 hover:bg-white/10 hover:text-white"
                    >
                      <Star className="size-4" fill={favorited ? "currentColor" : "none"} aria-hidden="true" />
                    </button>
                  </div>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => setSelectedCustom(template.id)} className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg border border-white/12 text-xs text-white/75 hover:bg-white/[0.06]">
                      <Eye className="size-3.5" aria-hidden="true" /> Preview
                    </button>
                    <button type="button" disabled={applying !== null} onClick={() => void applyCustom(template.id)} className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg bg-white text-xs font-medium text-black hover:bg-white/90 disabled:opacity-50">
                      <Sparkles className="size-3.5" aria-hidden="true" /> {applying === template.id ? "Applying…" : "Use design"}
                    </button>
                  </div>
                  {view === "mine" ? (
                    <div className="flex flex-wrap gap-3">
                    <button type="button" onClick={() => void shareDesign(template)} className="inline-flex items-center gap-1 text-[11px] text-white/60 hover:text-white"><Share2 className="size-3" /> Share link</button>
                    <button type="button" onClick={() => downloadDesign(template)} className="inline-flex items-center gap-1 text-[11px] text-white/60 hover:text-white"><Download className="size-3" /> Download</button>
                    <button
                      type="button"
                      onClick={() => void removeCustom(template.id)}
                      className="inline-flex items-center gap-1 text-[11px] text-white/40 hover:text-red-200"
                    >
                      <Trash2 className="size-3" aria-hidden="true" /> Remove saved design
                    </button>
                    </div>
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>
      )}

      <Dialog open={selected !== null} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="max-h-[90dvh] w-full overflow-y-auto border-white/15 bg-[#111113] text-white sm:max-w-3xl">
          {chosen ? (
            <>
              <DialogHeader>
                <DialogTitle>{chosen.name}</DialogTitle>
                <DialogDescription className="text-white/55">
                  Applying this template replaces your current appearance, including custom colors, background and layout. Your profile content stays intact.
                </DialogDescription>
              </DialogHeader>
              <div className="mx-auto max-h-[55dvh] w-full max-w-md overflow-y-auto rounded-xl border border-white/12">
                <ProfileRenderer document={applyTemplate(document, chosen.id)} interactive={false} />
              </div>
              <button
                type="button"
                disabled={applying !== null}
                onClick={() => void apply(chosen.id)}
                className="h-10 rounded-lg bg-white text-sm font-medium text-black hover:bg-white/90 disabled:opacity-50"
              >
                {applying === chosen.id ? "Applying…" : "Apply template"}
              </button>
            </>
          ) : null}
        </DialogContent>
      </Dialog>

      <Dialog open={selectedCustom !== null} onOpenChange={(open) => !open && setSelectedCustom(null)}>
        <DialogContent className="max-h-[90dvh] w-full overflow-y-auto border-white/15 bg-[#111113] text-white sm:max-w-3xl">
          {chosenCustom ? (
            <>
              <DialogHeader>
                <DialogTitle>{chosenCustom.name}</DialogTitle>
                <DialogDescription className="text-white/55">
                  Your saved appearance, previewed with current profile content.
                </DialogDescription>
              </DialogHeader>
              <div className="mx-auto max-h-[55dvh] w-full max-w-md overflow-y-auto rounded-xl border border-white/12">
                <ProfileRenderer document={normalizeProfileDocument({ ...document, theme: chosenCustom.theme })} interactive={false} />
              </div>
              <button
                type="button"
                disabled={applying !== null}
                onClick={() => void applyCustom(chosenCustom.id)}
                className="h-10 rounded-lg bg-white text-sm font-medium text-black hover:bg-white/90 disabled:opacity-50"
              >
                {applying === chosenCustom.id ? "Applying…" : "Use this design"}
              </button>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}
