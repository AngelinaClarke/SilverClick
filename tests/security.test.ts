import test from "node:test";
import assert from "node:assert/strict";
import {
  RateLimiter,
  createCsrfToken,
  createSessionToken,
  hashPassword,
  isPrivateOrReservedIp,
  validatePublicHttpUrl,
  verifyCsrfTokenPair,
  verifyPassword,
  verifySessionToken,
} from "../server/security.ts";

test("hashPassword and verifyPassword use salted scrypt and reject wrong passwords", () => {
  const hashA = hashPassword("Silver@1234");
  const hashB = hashPassword("Silver@1234");
  assert.notEqual(hashA, hashB);
  assert.ok(hashA.startsWith("scrypt$"));
  assert.equal(verifyPassword("Silver@1234", hashA), true);
  assert.equal(verifyPassword("WrongPass!", hashA), false);
  assert.equal(verifyPassword("Silver@1234", "corrupted$hash"), false);
});

test("session tokens validate signature and expiration", () => {
  const token = createSessionToken("asha_senior", 5000);
  const parsed = verifySessionToken(token);
  assert.deepEqual(parsed, { username: "asha_senior" });

  const tampered = `${token.slice(0, -3)}xxx`;
  assert.equal(verifySessionToken(tampered), null);

  const expired = createSessionToken("asha_senior", -1000);
  assert.equal(verifySessionToken(expired), null);
});

test("CSRF double-submit signed tokens match and reject forgery", () => {
  const tok = createCsrfToken();
  assert.equal(verifyCsrfTokenPair(tok, tok), true);
  assert.equal(verifyCsrfTokenPair(tok, `${tok}x`), false);
  assert.equal(verifyCsrfTokenPair(tok, undefined), false);
  assert.equal(verifyCsrfTokenPair("fake.tokenvaluehere", "fake.tokenvaluehere"), false);
});

test("RateLimiter enforces sliding window limit", () => {
  const limiter = new RateLimiter();
  const base = 1_700_000_000_000;
  assert.equal(limiter.check("1.2.3.4:auth", 2, 60_000, base).allowed, true);
  assert.equal(limiter.check("1.2.3.4:auth", 2, 60_000, base + 500).allowed, true);
  const blocked = limiter.check("1.2.3.4:auth", 2, 60_000, base + 1000);
  assert.equal(blocked.allowed, false);
  assert.ok(blocked.retryAfterSec >= 1);
  assert.equal(limiter.check("1.2.3.4:auth", 2, 60_000, base + 61_000).allowed, true);
});

test("SSRF guard rejects loopback, link-local metadata, private LAN, and non-HTTP URLs", async () => {
  assert.equal(isPrivateOrReservedIp("127.0.0.1"), true);
  assert.equal(isPrivateOrReservedIp("169.254.169.254"), true);
  assert.equal(isPrivateOrReservedIp("10.12.0.5"), true);
  assert.equal(isPrivateOrReservedIp("192.168.1.10"), true);
  assert.equal(isPrivateOrReservedIp("172.16.4.2"), true);
  assert.equal(isPrivateOrReservedIp("::1"), true);
  assert.equal(isPrivateOrReservedIp("8.8.8.8"), false);

  for (const unsafe of [
    "http://127.0.0.1:3000/api/health",
    "http://localhost:11434/api/tags",
    "http://169.254.169.254/latest/meta-data/",
    "http://10.0.0.5/admin",
    "http://192.168.1.1/",
    "file:///etc/passwd",
    "javascript:alert(1)",
    "data:text/html,<script>alert(1)</script>",
  ]) {
    const res = await validatePublicHttpUrl(unsafe);
    assert.equal(res.ok, false, `Expected ${unsafe} to be blocked`);
  }
});
