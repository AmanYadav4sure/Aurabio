import test from "node:test";
import assert from "node:assert/strict";

import {
  canRedo,
  canUndo,
  createEditorState,
  editorReducer,
  isDirty,
} from "../src/components/editor/editor-state.ts";
import {
  createEmptyProfileDocument,
  normalizeProfileDocument,
} from "../src/lib/profile-document.ts";

function withName(name) {
  return normalizeProfileDocument({ displayName: name });
}

test("an edit is undoable and redoable, and marks the state dirty", () => {
  let state = createEditorState(withName("Luna"));

  state = editorReducer(state, { type: "apply", doc: withName("Luna Reyes") });
  assert.equal(state.doc.displayName, "Luna Reyes");
  assert.equal(state.past.length, 1);
  assert.equal(isDirty(state), true);
  assert.equal(canUndo(state), true);
  assert.equal(canRedo(state), false);

  state = editorReducer(state, { type: "undo" });
  assert.equal(state.doc.displayName, "Luna");
  assert.equal(canUndo(state), false);
  assert.equal(canRedo(state), true);

  state = editorReducer(state, { type: "redo" });
  assert.equal(state.doc.displayName, "Luna Reyes");
  assert.equal(state.past.length, 1);
});

test("a new edit after undo clears the redo stack", () => {
  let state = createEditorState(withName("One"));
  state = editorReducer(state, { type: "apply", doc: withName("Two") });
  state = editorReducer(state, { type: "undo" });
  state = editorReducer(state, { type: "apply", doc: withName("Three") });

  assert.equal(state.doc.displayName, "Three");
  assert.equal(canRedo(state), false);
});

test("history is capped so a long session cannot grow without bound", () => {
  let state = createEditorState(createEmptyProfileDocument());
  for (let index = 0; index < 100; index += 1) {
    state = editorReducer(state, {
      type: "apply",
      doc: withName(`Name ${index}`),
    });
  }

  assert.equal(state.past.length, 60);
});

test("saving clears dirty and records the time; errors keep dirty", () => {
  let state = createEditorState(withName("Luna"));
  state = editorReducer(state, { type: "apply", doc: withName("Luna R") });

  state = editorReducer(state, { type: "saving" });
  assert.equal(state.saveState, "saving");
  assert.equal(isDirty(state), false);

  state = editorReducer(state, { type: "saved", savedAt: "2026-12-07T10:00:00.000Z" });
  assert.equal(state.saveState, "saved");
  assert.equal(state.savedAt, "2026-12-07T10:00:00.000Z");

  state = editorReducer(state, { type: "apply", doc: withName("Luna Reyes") });
  state = editorReducer(state, { type: "save-error", message: "Network failed" });
  assert.equal(state.saveState, "error");
  assert.equal(isDirty(state), true);
  assert.equal(state.error, "Network failed");
});

test("panel and device switches never create history entries", () => {
  let state = createEditorState(withName("Luna"));
  state = editorReducer(state, { type: "panel", panel: "music" });
  state = editorReducer(state, { type: "device", device: "mobile" });

  assert.equal(state.panel, "music");
  assert.equal(state.device, "mobile");
  assert.equal(state.past.length, 0);
});
