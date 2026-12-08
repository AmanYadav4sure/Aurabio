import test from "node:test";
import assert from "node:assert/strict";

import { hasValidImageSignature } from "../src/lib/image-validation.ts";

function bytes(values) {
  return new Uint8Array(values);
}

test("png, jpeg, gif and webp signatures are accepted", () => {
  assert.equal(
    hasValidImageSignature(bytes([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0]), "image/png"),
    true,
  );
  assert.equal(hasValidImageSignature(bytes([0xff, 0xd8, 0xff, 0xe0]), "image/jpeg"), true);
  assert.equal(
    hasValidImageSignature(bytes([...Buffer.from("GIF89a")]), "image/gif"),
    true,
  );
  assert.equal(
    hasValidImageSignature(bytes([...Buffer.from("RIFF0000WEBP")]), "image/webp"),
    true,
  );
});

test("mismatched and truncated files are rejected", () => {
  assert.equal(hasValidImageSignature(bytes([0xff, 0xd8, 0xff]), "image/png"), false);
  assert.equal(hasValidImageSignature(bytes([0x89, 0x50]), "image/png"), false);
  assert.equal(hasValidImageSignature(bytes([...Buffer.from("<svg>")]), "image/webp"), false);
  assert.equal(hasValidImageSignature(new Uint8Array(), "image/jpeg"), false);
});
