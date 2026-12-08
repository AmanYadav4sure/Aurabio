import test from "node:test";
import assert from "node:assert/strict";

import {
  absoluteAssetUrl,
  profileJsonLd,
  serializeJsonLd,
} from "../src/lib/seo.ts";
import { validateFeedback } from "../src/lib/feedback.ts";

test("asset URLs become absolute against the canonical URL", () => {
  assert.equal(
    absoluteAssetUrl("/api/media/avatar.png", "https://aurabio.app/luna/"),
    "https://aurabio.app/api/media/avatar.png",
  );
  assert.equal(
    absoluteAssetUrl("https://cdn.example/a.png", "https://aurabio.app/luna"),
    "https://cdn.example/a.png",
  );
  assert.equal(absoluteAssetUrl("", "https://aurabio.app"), undefined);
  assert.equal(absoluteAssetUrl(null, "https://aurabio.app"), undefined);
});

test("profile structured data contains a ProfilePage and Person", () => {
  const data = profileJsonLd({
    name: "Luna Reyes",
    username: "luna",
    url: "https://aurabio.app/luna",
    description: "Producer",
    image: "https://aurabio.app/a.png",
    category: "Music",
  });

  assert.equal(data?.["@type"], "ProfilePage");
  const person = data?.mainEntity;
  assert.equal(person["@type"], "Person");
  assert.equal(person.name, "Luna Reyes");
  assert.equal(person.alternateName, "@luna");
  assert.equal(person.url, "https://aurabio.app/luna");
});

test("incomplete identities produce no structured data", () => {
  assert.equal(profileJsonLd({ name: "", username: "luna", url: "x" }), null);
  assert.equal(profileJsonLd({ name: "Luna", username: "", url: "x" }), null);
});

test("feedback accepts a clear report and keeps only a local path", () => {
  const result = validateFeedback({
    category: "bug",
    message: "  The publish button stayed disabled.  ",
    pagePath: "https://evil.example/x",
  });

  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(result.value.category, "bug");
    assert.equal(result.value.message, "The publish button stayed disabled.");
    assert.equal(result.value.pagePath, "");
  }
});

test("feedback rejects short, long and unknown-category reports", () => {
  assert.equal(validateFeedback({ category: "bug", message: "short" }).ok, false);
  assert.equal(
    validateFeedback({ category: "bug", message: "x".repeat(2001) }).ok,
    false,
  );
  assert.equal(
    validateFeedback({ category: "spam", message: "a valid message here" }).ok,
    false,
  );
});

test("feedback honeypot is silently discarded", () => {
  const result = validateFeedback({
    category: "bug",
    message: "a valid message here",
    website: "https://spam.example",
  });
  assert.equal(result.ok, false);
  assert.equal(result.honeypot, true);
});

test("JSON-LD cannot close the script element", () => {
  const serialized = serializeJsonLd({
    name: "</script><script>alert(1)</script>",
    note: "a & b",
  });

  assert.equal(serialized.includes("</script>"), false);
  assert.equal(serialized.includes("<script>"), false);
  assert.match(serialized, /\\u003c\/script\\u003e/);
  assert.match(serialized, /\\u0026/);
});
