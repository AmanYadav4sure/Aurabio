"use client";

import { useCallback, useEffect, useRef, useReducer, useState } from "react";

import { ProfileRenderer } from "@/components/profile/profile-renderer";
import { EditorInspector } from "@/components/editor/editor-inspector";
import {
  createEditorState,
  editorReducer,
  EDITOR_PANELS,
  EDITOR_PANEL_LABELS,
  type EditorPanel,
  type EditorSaveState,
} from "@/components/editor/editor-state";
import {
  DEFAULT_THEME,
  MAX_SOCIALS,
  applyTemplate,
  getMusicWidget,
  moveItem,
  withPositions,
  type ProfileDocument,
  type ProfileSection,
  type ProfileSocialLink,
  type SocialPlatform,
  type ProfileWidget,
  type TemplatePreset,
  type WidgetKind,
} from "@/lib/profile-document";
import { cn } from "@/lib/utils";

const AUTOSAVE_DELAY = 900;

/** Starter config for each widget kind; every value is plain text. */
const WIDGET_DEFAULTS: Record<WidgetKind, Record<string, string>> = {
  music: { title: "", artist: "", url: "" },
  text: { title: "", body: "" },
  link: { title: "", url: "" },
  clock: { title: "Local time" },
  date: { title: "Today" },
  views: { title: "Profile views" },
  socials: { title: "Elsewhere" },
  gallery: { title: "Gallery", images: "" },
  skills: { title: "Skills", items: "" },
  projects: { title: "Projects", items: "" },
  github: { title: "GitHub", username: "", repos: "3" },
};

function newId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `id-${Math.random().toString(36).slice(2, 10)}`;
}

export function EditorShell({
  initialDoc,
  initialPanel,
}: {
  initialDoc: ProfileDocument;
  initialPanel: EditorPanel;
}) {
  const [state, dispatch] = useReducer(editorReducer, initialDoc, (doc) => {
    const base = createEditorState(doc);
    return initialPanel && initialPanel !== "profile"
      ? { ...base, panel: initialPanel }
      : base;
  });
  const [mobileView, setMobileView] = useState<"preview" | "edit">("edit");

  const docRef = useRef(state.doc);
  useEffect(() => {
    docRef.current = state.doc;
  }, [state.doc]);

  const requestRef = useRef(0);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const apply = useCallback((doc: ProfileDocument) => {
    dispatch({ type: "apply", doc });
  }, []);

  const patch = useCallback(
    (partial: Partial<ProfileDocument>) => {
      apply({ ...docRef.current, ...partial });
    },
    [apply],
  );

  const patchTheme = useCallback(
    (partial: Partial<ProfileDocument["theme"]>) => {
      apply({ ...docRef.current, theme: { ...docRef.current.theme, ...partial } });
    },
    [apply],
  );

  const chooseTemplate = useCallback(
    (template: TemplatePreset) => apply(applyTemplate(docRef.current, template)),
    [apply],
  );

  const patchSocial = useCallback(
    (id: string, partial: Partial<ProfileSocialLink>) => {
      apply({
        ...docRef.current,
        socials: docRef.current.socials.map((social) =>
          social.id === id ? { ...social, ...partial } : social,
        ),
      });
    },
    [apply],
  );

  const addSocial = useCallback((platform: SocialPlatform = "website") => {
    if (docRef.current.socials.length >= MAX_SOCIALS) return;
    const social: ProfileSocialLink = {
      id: newId(),
      platform,
      url: "",
      label: "",
      position: docRef.current.socials.length,
      visible: true,
    };
    apply({
      ...docRef.current,
      socials: withPositions([...docRef.current.socials, social]),
    });
  }, [apply]);

  const removeSocial = useCallback(
    (id: string) => {
      apply({
        ...docRef.current,
        socials: withPositions(docRef.current.socials.filter((social) => social.id !== id)),
      });
    },
    [apply],
  );

  const moveSocial = useCallback(
    (id: string, direction: -1 | 1) => {
      const list = docRef.current.socials;
      const index = list.findIndex((social) => social.id === id);
      if (index < 0) return;
      const next = moveItem(list, index, index + direction);
      apply({ ...docRef.current, socials: withPositions(next) });
    },
    [apply],
  );

  const resetTheme = useCallback(() => {
    apply({ ...docRef.current, theme: { ...DEFAULT_THEME } });
  }, [apply]);

  const resetSections = useCallback(() => {
    apply({ ...docRef.current, sections: [] });
  }, [apply]);

  const addSection = useCallback(() => {
    const section: ProfileSection = {
      id: newId(),
      kind: "text",
      title: "",
      body: "",
      position: docRef.current.sections.length,
      visible: true,
    };
    apply({
      ...docRef.current,
      sections: withPositions([...docRef.current.sections, section]),
    });
  }, [apply]);

  const patchSection = useCallback(
    (id: string, partial: Partial<ProfileSection>) => {
      apply({
        ...docRef.current,
        sections: docRef.current.sections.map((section) =>
          section.id === id ? { ...section, ...partial } : section,
        ),
      });
    },
    [apply],
  );

  const removeSection = useCallback(
    (id: string) => {
      apply({
        ...docRef.current,
        sections: withPositions(docRef.current.sections.filter((section) => section.id !== id)),
      });
    },
    [apply],
  );

  const moveSection = useCallback(
    (id: string, direction: -1 | 1) => {
      const list = docRef.current.sections;
      const index = list.findIndex((section) => section.id === id);
      if (index < 0) return;
      const next = moveItem(list, index, index + direction);
      apply({ ...docRef.current, sections: withPositions(next) });
    },
    [apply],
  );

  const addWidget = useCallback(
    (kind: WidgetKind) => {
      const widget: ProfileWidget = {
        id: newId(),
        kind,
        position: docRef.current.widgets.length,
        enabled: true,
        config: { ...WIDGET_DEFAULTS[kind] },
      };
      apply({
        ...docRef.current,
        widgets: withPositions([...docRef.current.widgets, widget]),
      });
    },
    [apply],
  );

  const patchWidget = useCallback(
    (id: string, partial: Partial<ProfileWidget>) => {
      apply({
        ...docRef.current,
        widgets: docRef.current.widgets.map((widget) =>
          widget.id === id
            ? { ...widget, ...partial, config: { ...widget.config, ...(partial.config ?? {}) } }
            : widget,
        ),
      });
    },
    [apply],
  );

  const removeWidget = useCallback(
    (id: string) => {
      apply({
        ...docRef.current,
        widgets: withPositions(docRef.current.widgets.filter((widget) => widget.id !== id)),
      });
    },
    [apply],
  );

  const addMusic = useCallback(() => {
    const existing = getMusicWidget(docRef.current);
    if (existing) return;
    const widget: ProfileWidget = {
      id: newId(),
      kind: "music",
      position: docRef.current.widgets.length,
      enabled: true,
      config: { title: "", artist: "", url: "" },
    };
    apply({
      ...docRef.current,
      widgets: withPositions([...docRef.current.widgets, widget]),
    });
  }, [apply]);

  // Autosave
  const save = useCallback(async () => {
    const requestId = ++requestRef.current;
    const doc = docRef.current;
    dispatch({ type: "saving" });
    try {
      const response = await fetch("/api/profile/document", {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(doc),
      });
      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as { error?: string } | null;
        throw new Error(payload?.error ?? "Save failed");
      }
      const payload = (await response.json()) as { savedAt?: string };
      if (requestId !== requestRef.current) return;
      dispatch({ type: "saved", savedAt: payload.savedAt ?? new Date().toISOString() });
    } catch (error) {
      if (requestId !== requestRef.current) return;
      dispatch({
        type: "save-error",
        message: error instanceof Error ? error.message : "Save failed",
      });
    }
  }, []);

  useEffect(() => {
    if (state.saveState !== "dirty") return;
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      void save();
    }, AUTOSAVE_DELAY);
    return () => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
    };
  }, [state.saveState, state.doc, save]);

  // beforeunload warning
  useEffect(() => {
    const handler = (event: BeforeUnloadEvent) => {
      if (state.saveState === "dirty" || state.saveState === "saving") {
        event.preventDefault();
        event.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [state.saveState]);

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      const mod = event.metaKey || event.ctrlKey;
      if (!mod) return;
      if (event.key.toLowerCase() === "s") {
        event.preventDefault();
        void save();
      } else if (event.key.toLowerCase() === "z" && !event.shiftKey) {
        event.preventDefault();
        dispatch({ type: "undo" });
      } else if ((event.key.toLowerCase() === "z" && event.shiftKey) || event.key.toLowerCase() === "y") {
        event.preventDefault();
        dispatch({ type: "redo" });
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [save]);

  const saveStateLabel: Record<EditorSaveState, string> = {
    saved: state.savedAt ? `Saved ${new Date(state.savedAt).toLocaleTimeString()}` : "Saved",
    dirty: "Unsaved changes",
    saving: "Saving…",
    error: "Save failed",
  };

  const deviceWidth = state.device === "desktop" ? "max-w-[48rem]" : "max-w-[24rem]";

  return (
    <div className="flex h-[calc(100dvh-4rem)] min-h-[32rem] min-w-0 flex-col overflow-hidden bg-[#102417] text-white">
      <header className="flex flex-col gap-2 border-b border-white/8 px-3 py-2 sm:flex-row sm:items-center sm:justify-between sm:px-4 sm:py-3">
        <div className="flex min-w-0 items-center gap-3">
          <h1 className="text-sm font-medium">Editor</h1>
          <span
            className={cn(
              "font-mono text-[10px] tracking-[0.14em] uppercase",
              state.saveState === "error" ? "text-red-300" : "text-white/45",
            )}
          >
            {saveStateLabel[state.saveState]}
          </span>
        </div>
        <div className="flex min-w-0 flex-wrap items-center gap-1.5 sm:flex-nowrap sm:gap-2">
          <button
            type="button"
            onClick={() => dispatch({ type: "undo" })}
            disabled={!state.past.length}
            className="rounded-md border border-white/10 px-2.5 py-1.5 text-xs text-white/70 disabled:opacity-30"
          >
            Undo
          </button>
          <button
            type="button"
            onClick={() => dispatch({ type: "redo" })}
            disabled={!state.future.length}
            className="rounded-md border border-white/10 px-2.5 py-1.5 text-xs text-white/70 disabled:opacity-30"
          >
            Redo
          </button>
          <div className="flex rounded-md border border-white/10 p-0.5">
            <button
              type="button"
              onClick={() => dispatch({ type: "device", device: "desktop" })}
              className={cn(
                "rounded px-2.5 py-1 text-xs",
                state.device === "desktop" ? "bg-white/12 text-white" : "text-white/55",
              )}
            >
              Desktop
            </button>
            <button
              type="button"
              onClick={() => dispatch({ type: "device", device: "mobile" })}
              className={cn(
                "rounded px-2.5 py-1 text-xs",
                state.device === "mobile" ? "bg-white/12 text-white" : "text-white/55",
              )}
            >
              Mobile
            </button>
          </div>
          <button
            type="button"
            onClick={() => void save()}
            className="rounded-md border border-[#b8d7ac] bg-[#e0edc9] px-3 py-1.5 text-xs font-medium text-[#174d16] transition-colors hover:bg-[#f3f8e9]"
          >
            Save now
          </button>
        </div>
      </header>

      {state.saveState === "error" ? (
        <div className="border-b border-red-400/20 bg-red-400/10 px-4 py-2 text-xs text-red-200">
          {state.error ?? "Save failed"}{" "}
          <button
            type="button"
            onClick={() => void save()}
            className="underline underline-offset-2 hover:text-white"
          >
            Retry
          </button>
        </div>
      ) : null}

      <div className="grid grid-cols-2 gap-2 border-b border-white/8 px-3 py-2 md:hidden">
        {(["edit", "preview"] as const).map((view) => (
          <button
            key={view}
            type="button"
            aria-pressed={mobileView === view}
            onClick={() => setMobileView(view)}
            className={cn(
              "min-h-10 rounded-lg text-sm font-medium",
              mobileView === view ? "bg-[#e0edc9] text-[#174d16]" : "text-white/70",
            )}
          >
            {view === "edit" ? "Customize" : "Preview"}
          </button>
        ))}
      </div>

      {mobileView === "edit" ? (
        <div className="border-b border-white/8 px-3 py-2 md:hidden">
          <select
            aria-label="Editor panel"
            value={state.panel}
            onChange={(event) => dispatch({ type: "panel", panel: event.target.value as EditorPanel })}
            className="h-10 w-full rounded-md border border-white/12 bg-[#171719] px-2 text-sm text-white"
          >
            {EDITOR_PANELS.map((panel) => (
              <option key={panel} value={panel}>
                {EDITOR_PANEL_LABELS[panel]}
              </option>
            ))}
          </select>
        </div>
      ) : null}

      <div className="grid min-h-0 min-w-0 flex-1 grid-cols-1 md:grid-cols-[minmax(0,1fr)_minmax(17rem,20rem)] xl:grid-cols-[14.5rem_minmax(0,1fr)_21rem]">
        <aside className="hidden min-h-0 overflow-y-auto border-r border-white/8 xl:block">
          <nav className="flex flex-col gap-1 p-3">
            {EDITOR_PANELS.map((panel) => (
              <button
                key={panel}
                type="button"
                onClick={() => dispatch({ type: "panel", panel })}
                className={cn(
                  "flex items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors",
                  state.panel === panel
                    ? "bg-[#e0edc9] text-[#174d16]"
                    : "text-white/60 hover:bg-white/[0.04] hover:text-white",
                )}
              >
                <span>{EDITOR_PANEL_LABELS[panel]}</span>
              </button>
            ))}
          </nav>
        </aside>

        <main className={cn("min-h-0 min-w-0 overflow-x-hidden overflow-y-auto p-3 md:block md:p-4 xl:p-6", mobileView === "preview" ? "block" : "hidden")}>
          <div className={cn("mx-auto w-full", deviceWidth)}>
            <div className="h-[calc(100dvh-15rem)] min-h-[520px] overflow-y-auto rounded-2xl border border-white/10 bg-black/20">
              <ProfileRenderer document={state.doc} interactive={false} />
            </div>
          </div>
        </main>

        <aside className={cn("min-h-0 min-w-0 overflow-y-auto border-l border-white/8 md:block", mobileView === "edit" ? "block" : "hidden")}>
          <div className="p-4">
            <EditorInspector
              doc={state.doc}
              panel={state.panel}
              onPatch={patch}
              onTheme={patchTheme}
              onApplyTemplate={chooseTemplate}
              onAddSocial={addSocial}
              onSocial={patchSocial}
              onRemoveSocial={removeSocial}
              onMoveSocial={moveSocial}
              onResetTheme={resetTheme}
              onResetSections={resetSections}
              onAddSection={addSection}
              onSection={patchSection}
              onRemoveSection={removeSection}
              onMoveSection={moveSection}
              onAddWidget={addWidget}
              onWidget={patchWidget}
              onRemoveWidget={removeWidget}
              onAddMusic={addMusic}
            />
          </div>
        </aside>
      </div>

    </div>
  );
}

