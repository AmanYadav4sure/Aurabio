import test from "node:test";
import assert from "node:assert/strict";

import {
  normalizeUsername,
  validateUsername,
  RESERVED_USERNAMES,
} from "../src/lib/username.ts";

test("normalizeUsername trims and lowercases", () => {
  assert.equal(normalizeUsername("  LunaReyes "), "lunareyes");
});

test("valid handles pass", () => {
  for (const handle of ["luna", "kai_nakamura", "sofia-m", "theo42"]) {
    assert.equal(validateUsername(handle), null, handle);
  }
});

test("short, long and malformed handles are rejected", () => {
  assert.match(validateUsername("ab"), /at least/);
  assert.match(validateUsername("a".repeat(21)), /at most/);
  assert.match(validateUsername("1luna"), /Start with a letter/);
  assert.match(validateUsername("luna reyes"), /Start with a letter/);
  assert.match(validateUsername("luna--reyes"), /repeated/);
});

test("reserved handles are rejected", () => {
  for (const handle of RESERVED_USERNAMES) {
    assert.match(validateUsername(handle), /reserved/, handle);
  }
});

test("empty input asks for a username", () => {
  assert.match(validateUsername("   "), /Choose a username/);
});
