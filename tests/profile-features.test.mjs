import test from "node:test";
import assert from "node:assert/strict";

import {
  BACKGROUND_KINDS,
  PROFILE_TEMPLATES,
  TEMPLATE_PRESETS,
  WIDGET_KINDS,
  applyTemplate,
  createEmptyProfileDocument,
  normalizeProfileDocument,
} from "../src/lib/profile-document.ts";
import { profileBadges } from "../src/lib/badges.ts";

test("background kinds cover the supported layers", () => {
  assert.deepEqual([...BACKGROUND_KINDS], [
    "preset",
    "solid",
    "gradient",
    "image",
    "video",
    "animated",
  ]);
});

test("background settings are normalised and unsafe media is dropped", () => {
  const doc = normalizeProfileDocument({
    theme: {
      backgroundKind: "video",
      backgroundImageUrl: "javascript:alert(1)",
      backgroundVideoUrl: "https://cdn.example/loop.mp4",
      gradientFrom: "red",
      gradientTo: "#00FF00",
      overlayOpacity: 9,
      effects: { particles: "yes", tilt: true },
    },
  });

  assert.equal(doc.theme.backgroundKind, "video");
  assert.equal(doc.theme.backgroundImageUrl, "");
  assert.equal(doc.theme.backgroundVideoUrl, "https://cdn.example/loop.mp4");
  assert.equal(doc.theme.gradientFrom, "#0b0b12");
  assert.equal(doc.theme.gradientTo, "#00ff00");
  assert.equal(doc.theme.overlayOpacity, 0.9);
  assert.equal(doc.theme.effects.particles, false);
  assert.equal(doc.theme.effects.tilt, true);
});

test("unknown background kinds fall back to the preset", () => {
  const doc = normalizeProfileDocument({
    theme: { backgroundKind: "iframe" },
  });

  assert.equal(doc.theme.backgroundKind, "preset");
});

test("widget kinds expand and gallery lines are sanitised", () => {
  assert.ok(WIDGET_KINDS.includes("github"));
  assert.ok(WIDGET_KINDS.includes("clock"));

  const doc = normalizeProfileDocument({
    widgets: [
      {
        kind: "gallery",
        config: {
          images:
            "https://a.example/1.png\njavascript:alert(1)\n/api/media/x.png",
        },
      },
      { kind: "github", config: { username: "octo cat!!" } },
      { kind: "clock" },
      { kind: "html", config: {} },
    ],
  });

  assert.deepEqual(
    doc.widgets.map((widget) => widget.kind),
    ["gallery", "github", "clock"],
  );
  assert.equal(
    doc.widgets[0].config.images,
    "https://a.example/1.png\n/api/media/x.png",
  );
  assert.equal(doc.widgets[1].config.username, "octocat");
});

test("applying a template changes appearance and keeps profile content", () => {
  const original = normalizeProfileDocument({
    username: "luna",
    displayName: "Luna",
    bio: "Music and stories",
    theme: {
      backgroundKind: "image",
      backgroundImageUrl: "https://example.com/old.png",
      effects: { particles: true, reducedMotion: true },
    },
    socials: [{ platform: "website", url: "https://example.com" }],
  });
  const next = applyTemplate(original, "neon-cyber");
  assert.equal(next.username, "luna");
  assert.equal(next.bio, "Music and stories");
  assert.deepEqual(next.socials, original.socials);
  assert.equal(next.theme.templateStyle, "neon-cyber");
  assert.equal(next.theme.backgroundKind, "gradient");
  assert.equal(next.theme.backgroundImageUrl, "");
  assert.equal(next.theme.effects.particles, false);
  assert.equal(next.theme.effects.reducedMotion, true);
});

test("all template IDs round-trip without changing profile content or old saved themes", () => {
  assert.deepEqual(new Set(PROFILE_TEMPLATES.map(({ id }) => id)), new Set(TEMPLATE_PRESETS));
  assert.equal(PROFILE_TEMPLATES.length, TEMPLATE_PRESETS.length);
  const original = normalizeProfileDocument({
    username: "luna",
    avatarUrl: "/avatars/pfp-3.jpg",
    bannerUrl: "/templates/void-bloom.svg",
    theme: { accent: "#a855f7", backgroundKind: "image", backgroundImageUrl: "/templates/void-bloom.svg" },
    sections: [{ kind: "text", title: "Work", body: "My portfolio" }],
    widgets: [{ kind: "music", config: { url: "/audio/midnight-protocol-demo.mp3", title: "Demo" } }],
  });
  assert.equal(original.theme.templateStyle, undefined);
  assert.equal(original.theme.backgroundImageUrl, "/templates/void-bloom.svg");
  for (const id of TEMPLATE_PRESETS) {
    const next = normalizeProfileDocument(JSON.parse(JSON.stringify(applyTemplate(original, id))));
    assert.equal(next.theme.templateStyle, id);
    assert.equal(next.theme.templateStyleVersion, 2);
    assert.equal(next.bannerUrl, original.bannerUrl);
    assert.equal(next.avatarUrl, original.avatarUrl);
    assert.deepEqual(next.sections, original.sections);
    assert.deepEqual(next.widgets, original.widgets);
  }
  assert.equal(normalizeProfileDocument({ theme: { templateStyle: "unknown" } }).theme.templateStyle, undefined);
});

test("old applied designs retain their existing renderer and settings after saving", () => {
  const draft = createEmptyProfileDocument();
  const legacy = applyTemplate(draft, "chrome-orbit", 1);
  const saved = normalizeProfileDocument(JSON.parse(JSON.stringify(legacy)));
  assert.equal(saved.theme.templateStyle, "chrome-orbit");
  assert.equal(saved.theme.templateStyleVersion, undefined);
  assert.equal(saved.theme.background, "slate");
  assert.equal(applyTemplate(saved, "chrome-orbit").theme.background, "paper");
  assert.equal(normalizeProfileDocument({ theme: { templateStyle: "unknown", templateStyleVersion: 2 } }).theme.templateStyleVersion, undefined);
});

test("badges track actual profile milestones", () => {
  const empty = profileBadges(createEmptyProfileDocument(), 0);
  assert.equal(empty.filter((badge) => badge.current >= badge.goal).length, 0);

  const doc = normalizeProfileDocument({
    username: "luna",
    bio: "Music and stories",
    isPublished: true,
    isVisible: true,
    socials: [
      { platform: "website", url: "https://example.com" },
      { platform: "github", url: "https://github.com/luna" },
    ],
  });
  const earned = profileBadges(doc, 10)
    .filter((badge) => badge.current >= badge.goal)
    .map((badge) => badge.id);
  assert.ok(earned.includes("claimed"));
  assert.ok(earned.includes("connected"));
  assert.ok(earned.includes("ten-views"));
  assert.ok(!earned.includes("hundred-views"));
  assert.ok(!earned.includes("domain"));
});
