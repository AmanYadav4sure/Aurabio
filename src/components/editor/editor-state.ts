import type { ProfileDocument } from "@/lib/profile-document";

export const EDITOR_PANELS = [
  "profile",
  "appearance",
  "background",
  "media",
  "socials",
  "music",
  "widgets",
  "effects",
  "advanced",
] as const;

export type EditorPanel = (typeof EDITOR_PANELS)[number];

export const EDITOR_PANEL_LABELS: Record<EditorPanel, string> = {
  profile: "Profile information",
  appearance: "Appearance",
  background: "Background",
  media: "Avatar and banner",
  socials: "Social links",
  music: "Music",
  widgets: "Widgets",
  effects: "Effects",
  advanced: "Advanced settings",
};

export type EditorSaveState = "saved" | "dirty" | "saving" | "error";

export type EditorState = {
  doc: ProfileDocument;
  past: ProfileDocument[];
  future: ProfileDocument[];
  panel: EditorPanel;
  device: "desktop" | "mobile";
  saveState: EditorSaveState;
  savedAt: string | null;
  error: string | null;
};

export type EditorAction =
  | { type: "apply"; doc: ProfileDocument }
  | { type: "undo" }
  | { type: "redo" }
  | { type: "panel"; panel: EditorPanel }
  | { type: "device"; device: "desktop" | "mobile" }
  | { type: "saving" }
  | { type: "saved"; savedAt: string }
  | { type: "save-error"; message: string };

const HISTORY_LIMIT = 60;

export function createEditorState(doc: ProfileDocument): EditorState {
  return {
    doc,
    past: [],
    future: [],
    panel: "profile",
    device: "desktop",
    saveState: "saved",
    savedAt: null,
    error: null,
  };
}

/**
 * Every edit goes through one action so undo, redo and the dirty flag cannot
 * drift from the preview. History keeps full documents, which is cheap at this
 * size and makes undo exact.
 */
export function editorReducer(
  state: EditorState,
  action: EditorAction,
): EditorState {
  switch (action.type) {
    case "apply":
      return {
        ...state,
        doc: action.doc,
        past: [...state.past, state.doc].slice(-HISTORY_LIMIT),
        future: [],
        saveState: "dirty",
        error: null,
      };

    case "undo": {
      const previous = state.past.at(-1);
      if (!previous) return state;
      return {
        ...state,
        doc: previous,
        past: state.past.slice(0, -1),
        future: [state.doc, ...state.future].slice(0, HISTORY_LIMIT),
        saveState: "dirty",
        error: null,
      };
    }

    case "redo": {
      const next = state.future[0];
      if (!next) return state;
      return {
        ...state,
        doc: next,
        past: [...state.past, state.doc].slice(-HISTORY_LIMIT),
        future: state.future.slice(1),
        saveState: "dirty",
        error: null,
      };
    }

    case "panel":
      return { ...state, panel: action.panel };

    case "device":
      return { ...state, device: action.device };

    case "saving":
      return { ...state, saveState: "saving", error: null };

    case "saved":
      return {
        ...state,
        saveState: "saved",
        savedAt: action.savedAt,
        error: null,
      };

    case "save-error":
      return { ...state, saveState: "error", error: action.message };

    default:
      return state;
  }
}

export function canUndo(state: EditorState): boolean {
  return state.past.length > 0;
}

export function canRedo(state: EditorState): boolean {
  return state.future.length > 0;
}

export function isDirty(state: EditorState): boolean {
  return state.saveState === "dirty" || state.saveState === "error";
}
