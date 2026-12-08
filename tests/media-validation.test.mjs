import test from "node:test";
import assert from "node:assert/strict";

import {
  MAX_AUDIO_BYTES,
  checkMediaUpload,
  hasValidMediaSignature,
} from "../src/lib/media-validation.ts";

function bytes(values) {
  return new Uint8Array(values);
}

function text(value) {
  return new Uint8Array(Buffer.from(value));
}

test("audio and video signatures are accepted", () => {
  assert.equal(hasValidMediaSignature(text("ID3\u0004\u0000"), "audio/mpeg"), true);
  assert.equal(hasValidMediaSignature(bytes([0xff, 0xfb, 0x90, 0x00]), "audio/mpeg"), true);
  assert.equal(hasValidMediaSignature(text("OggS\u0000\u0002"), "audio/ogg"), true);
  assert.equal(hasValidMediaSignature(text("RIFF0000WAVEfmt "), "audio/wav"), true);
  assert.equal(hasValidMediaSignature(text("\u0000\u0000\u0000\u0018ftypM4A "), "audio/x-m4a"), true);
  assert.equal(hasValidMediaSignature(text("\u0000\u0000\u0000\u0018ftypisom"), "video/mp4"), true);
  assert.equal(
    hasValidMediaSignature(bytes([0x1a, 0x45, 0xdf, 0xa3, 0x01]), "video/webm"),
    true,
  );
});

test("mislabelled and truncated media is rejected", () => {
  assert.equal(hasValidMediaSignature(text("<script>alert(1)</script>"), "audio/mpeg"), false);
  assert.equal(hasValidMediaSignature(text("OggS"), "video/mp4"), false);
  assert.equal(hasValidMediaSignature(text("\u0000\u0000\u0000\u0018ftypisom"), "audio/mpeg"), false);
  assert.equal(hasValidMediaSignature(new Uint8Array(), "video/webm"), false);
});

test("upload kinds map to the right category, limit and extension", () => {
  const audio = checkMediaUpload({ type: "audio/mpeg", size: 1024 }, "audio");
  assert.equal(audio.ok, true);
  assert.equal(audio.category, "audio");
  assert.equal(audio.extension, "mp3");
  assert.equal(audio.maxBytes, MAX_AUDIO_BYTES);

  const video = checkMediaUpload({ type: "video/mp4", size: 1024 }, "background-video");
  assert.equal(video.ok, true);
  assert.equal(video.category, "video");
  assert.equal(video.extension, "mp4");

  const image = checkMediaUpload({ type: "image/webp", size: 1024 }, "background-image");
  assert.equal(image.ok, true);
  assert.equal(image.category, "image");
});

test("size, type, empty files and unknown kinds are refused with a status", () => {
  const tooLarge = checkMediaUpload(
    { type: "video/mp4", size: MAX_AUDIO_BYTES * 4 },
    "background-video",
  );
  assert.equal(tooLarge.ok, false);
  assert.equal(tooLarge.status, 413);

  const wrongType = checkMediaUpload({ type: "image/png", size: 100 }, "audio");
  assert.equal(wrongType.ok, false);
  assert.equal(wrongType.status, 415);

  const empty = checkMediaUpload({ type: "audio/mpeg", size: 0 }, "audio");
  assert.equal(empty.ok, false);
  assert.equal(empty.status, 400);

  const unknown = checkMediaUpload({ type: "audio/mpeg", size: 100 }, "resume");
  assert.equal(unknown.ok, false);
  assert.equal(unknown.status, 400);
});
