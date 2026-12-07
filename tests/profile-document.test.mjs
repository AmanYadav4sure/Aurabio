import test from "node:test";
import assert from "node:assert/strict";

import {
  PROFILE_CATEGORIES,
  createEmptyProfileDocument,
  getMusicWidget,
  moveItem,
  normalizeProfileDocument,
  sanitizeAccent,
  sanitizeExternalUrl,
  sanitizeImageUrl,
  visibleSections,
  withPositions,
} from "../src/lib/profile-document.ts";
import { CATEGORIES, THEMES } from "../src/lib/username.ts";

test("shared category and theme lists stay in step with username rules", () => {
  assert.deepEqual([...PROFILE_CATEGORIES], [...CATEGORIES]);
  assert.deepEqual(
    [...["noir", "paper", "slate"]],
    [...THEMES],
  );
});

test("missing data becomes a complete safe document", () => {
  const doc = normalizeProfileDocument(null);
  assert.deepEqual(doc, createEmptyProfileDocument());
});

test("unsafe values are dropped instead of rendered", () => {
  const doc = normalizeProfileDocument({
    displayName: "  Luna  ",
    bio: "<script>alert(1)</script>",
    avatarUrl: "javascript:alert(1)",
    bannerUrl: "//evil.example/banner.png",
    theme: {
      preset: "neon",
      accent: "red; background: url(x)",
      background: "paper",
      font: "comic",
      effects: { grain: "yes", glow: true },
    },
    socials: [
      { platform: "github", url: "javascript:alert(1)" },
      { platform: "x", url: "https://x.com/luna", position: 1 },
      { platform: "unknown", url: "https://example.com" },
    ],
    sections: [{ kind: "html", title: "x" }],
    widgets: [{ kind: "music", config: { title: "Night", artist: "Luna" } }],
  });

  assert.equal(doc.displayName, "Luna");
  assert.equal(doc.avatarUrl, "");
  assert.equal(doc.bannerUrl, "");
  assert.equal(doc.bio, "<script>alert(1)</script>");
  assert.equal(doc.theme.preset, "noir");
  assert.equal(doc.theme.accent, "#ffffff");
  assert.equal(doc.theme.font, "sans");
  assert.equal(doc.theme.background, "paper");
  assert.equal(doc.theme.effects.grain, false);
  assert.equal(doc.theme.effects.glow, true);
  assert.equal(doc.socials.length, 1);
  assert.equal(doc.socials[0].platform, "x");
  assert.equal(doc.sections.length, 0);
  assert.equal(doc.widgets.length, 1);
  assert.equal(getMusicWidget(doc)?.config.title, "Night");
});

test("only hex colours and http(s), mailto or local paths are allowed", () => {
  assert.equal(sanitizeAccent("#Aa00ff"), "#aa00ff");
  assert.equal(sanitizeAccent("#fff"), "#ffffff");
  assert.equal(sanitizeAccent("white"), "#ffffff");

  assert.equal(sanitizeExternalUrl("https://example.com/a"), "https://example.com/a");
  assert.equal(sanitizeExternalUrl("mailto:hi@example.com"), "mailto:hi@example.com");
  assert.equal(sanitizeExternalUrl("javascript:alert(1)"), "");
  assert.equal(sanitizeExternalUrl("data:text/html,hi"), "");
  assert.equal(sanitizeImageUrl("/avatars/pfp-1.png"), "/avatars/pfp-1.png");
  assert.equal(sanitizeImageUrl("//cdn.example/x.png"), "");
});

test("sections are ordered by position and hidden ones are filtered", () => {
  const doc = normalizeProfileDocument({
    sections: [
      { kind: "text", title: "Later", body: "b", position: 3, visible: true },
      { kind: "text", title: "Hidden", body: "b", position: 0, visible: false },
      { kind: "text", title: "First", body: "b", position: 1, visible: true },
    ],
  });

  assert.deepEqual(
    visibleSections(doc).map((section) => section.title),
    ["First", "Later"],
  );
  assert.deepEqual(
    doc.sections.map((section) => section.position),
    [0, 1, 2],
  );
});

test("moving and renumbering list entries is stable", () => {
  assert.deepEqual(moveItem(["a", "b", "c"], 2, 0), ["c", "a", "b"]);
  assert.deepEqual(moveItem(["a", "b", "c"], 0, 9), ["b", "c", "a"]);
  assert.deepEqual(moveItem(["a", "b", "c"], 5, 1), ["a", "b", "c"]);

  assert.deepEqual(
    withPositions([{ position: 5 }, { position: 9 }]),
    [{ position: 0 }, { position: 1 }],
  );
});
