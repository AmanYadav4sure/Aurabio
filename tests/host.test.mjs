import test from "node:test";
import assert from "node:assert/strict";

import {
  checkConnectableDomain,
  isIpAddress,
  isPlatformHost,
  normalizeHostname,
  resolveHost,
} from "../src/lib/host.ts";

test("hostnames are normalised case, port and trailing dots", () => {
  assert.equal(normalizeHostname(" LUNA.Aurabio.app.:3000 "), "luna.aurabio.app");
  assert.equal(normalizeHostname("aurabio.app."), "aurabio.app");
});

test("root, www and reserved labels stay on the application", () => {
  for (const host of [
    "aurabio.app",
    "www.aurabio.app",
    "dashboard.aurabio.app",
    "pricing.aurabio.app",
    "localhost:3000",
    "aura-preview.vercel.app",
  ]) {
    assert.equal(resolveHost(host, "aurabio.app").kind, "root", host);
  }
});

test("a single valid handle label becomes a profile subdomain", () => {
  const route = resolveHost("LUNA.aurabio.app.", "aurabio.app");
  assert.equal(route.kind, "subdomain");
  assert.equal(route.username, "luna");
});

test("platform hosts and IP addresses are recognised", () => {
  assert.equal(isPlatformHost("aurabio.app", "aurabio.app"), true);
  assert.equal(isPlatformHost("luna.aurabio.app", "aurabio.app"), true);
  assert.equal(isPlatformHost("aura.vercel.app", "aurabio.app"), true);
  assert.equal(isPlatformHost("yourname.com", "aurabio.app"), false);
  assert.equal(isIpAddress("127.0.0.1"), true);
  assert.equal(isIpAddress("::1"), true);
  assert.equal(isIpAddress("yourname.com"), false);
});

test("connectable domains reject platform, IP, single-label and malformed hosts", () => {
  assert.deepEqual(checkConnectableDomain("yourname.com", "aurabio.app"), { ok: true });
  assert.equal(checkConnectableDomain("aurabio.app", "aurabio.app").ok, false);
  assert.equal(checkConnectableDomain("luna.aurabio.app", "aurabio.app").ok, false);
  assert.equal(checkConnectableDomain("127.0.0.1", "aurabio.app").ok, false);
  assert.equal(checkConnectableDomain("localhost", "aurabio.app").ok, false);
  assert.equal(checkConnectableDomain("bad_host.com", "aurabio.app").ok, false);
});

test("hostname spoofing and nested labels are treated as custom domains", () => {
  for (const host of [
    "aurabio.app.evil.com",
    "evil.aurabio.app.evil.com",
    "a.b.aurabio.app",
    "ab.aurabio.app",
    "some-other-site.com",
  ]) {
    const route = resolveHost(host, "aurabio.app");
    assert.notEqual(route.kind, "subdomain", host);
  }
});
