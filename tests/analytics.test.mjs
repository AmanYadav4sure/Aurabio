import test from "node:test";
import assert from "node:assert/strict";

import {
  categorizeDevice,
  categorizeReferrer,
  isBotUserAgent,
  normalizeCountryCode,
  utcDayWindow,
} from "../src/lib/analytics.ts";

test("bots are detected before device categories", () => {
  assert.equal(isBotUserAgent("Mozilla/5.0 (compatible; Googlebot/2.1)"), true);
  assert.equal(isBotUserAgent(""), true);
  assert.equal(isBotUserAgent(null), true);
  assert.equal(isBotUserAgent("curl/8.0"), true);
  assert.equal(categorizeDevice("Mozilla/5.0 (compatible; Bingbot/2.0)"), "bot");
});

test("devices are bucketed coarsely", () => {
  assert.equal(
    categorizeDevice(
      "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148",
    ),
    "mobile",
  );
  assert.equal(
    categorizeDevice(
      "Mozilla/5.0 (iPad; CPU OS 18_0 like Mac OS X) AppleWebKit/605.1.15",
    ),
    "tablet",
  );
  assert.equal(
    categorizeDevice(
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36",
    ),
    "desktop",
  );
});

test("referrers fall into safe buckets", () => {
  assert.equal(categorizeReferrer(null), "direct");
  assert.equal(categorizeReferrer(""), "direct");
  assert.equal(
    categorizeReferrer("https://www.google.com/search?q=aurabio"),
    "search",
  );
  assert.equal(categorizeReferrer("https://t.co/abc"), "social");
  assert.equal(categorizeReferrer("https://example.org/post"), "referral");
  assert.equal(categorizeReferrer("not a url"), "other");
  assert.equal(
    categorizeReferrer("https://aurabio.app/luna", "aurabio.app"),
    "direct",
  );
});

test("country codes are normalised or dropped", () => {
  assert.equal(normalizeCountryCode("id"), "ID");
  assert.equal(normalizeCountryCode(" usa "), "unknown");
  assert.equal(normalizeCountryCode(undefined), "unknown");
});

test("utc day windows are inclusive", () => {
  const now = new Date("2026-12-07T23:30:00.000Z");
  const { from, to } = utcDayWindow(7, now);
  assert.equal(to.toISOString().slice(0, 10), "2026-12-07");
  assert.equal(from.toISOString().slice(0, 10), "2026-12-01");
});
