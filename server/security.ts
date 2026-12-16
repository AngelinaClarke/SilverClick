import crypto from "node:crypto";
import dns from "node:dns/promises";
import type http from "node:http";
import net from "node:net";
import type { NextFunction, Request, Response } from "express";
import { logger } from "./logger.ts";

const IS_PROD = process.env.NODE_ENV === "production";
const CONFIGURED_SECRET = (process.env.SESSION_SECRET || process.env.SILVERCLICK_SECRET || "").trim();

export const HAS_PERSISTENT_SESSION_SECRET = CONFIGURED_SECRET.length >= 24;

if (IS_PROD && !HAS_PERSISTENT_SESSION_SECRET && process.env.SILVERCLICK_NO_LISTEN !== "1") {
  logger.warn("security.session_secret_missing", {
    detail:
      "Production mode detected without a persistent 24+ char SESSION_SECRET. Active sessions will reset across restarts or instances.",
  });
}

// Signing key reads persistent env in production, or strong per-process key for dev/preview
const SIGNING_SECRET = CONFIGURED_SECRET || crypto.randomBytes(32).toString("hex");

export const SESSION_COOKIE_NAME = "sc_session";
export const CSRF_COOKIE_NAME = "sc_csrf";

export function isHttpsRequest(req: Request): boolean {
  if (req.secure) return true;
  const proto = String(req.headers["x-forwarded-proto"] || "").toLowerCase();
  return proto.split(",")[0].trim() === "https";
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `scrypt$${salt}$${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split("$");
  if (parts.length !== 3 || parts[0] !== "scrypt") return false;
  const [, salt, hexKey] = parts;
  if (!salt || !hexKey) return false;
  try {
    const derived = crypto.scryptSync(password, salt, 64);
    const expected = Buffer.from(hexKey, "hex");
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

function signPayload(payloadB64: string): string {
  return crypto.createHmac("sha256", SIGNING_SECRET).update(payloadB64).digest("base64url");
}

export function createSessionToken(username: string, ttlMs = 1000 * 60 * 60 * 12): string {
  const exp = Date.now() + ttlMs;
  const payload = Buffer.from(JSON.stringify({ u: username, exp }), "utf8").toString("base64url");
  const sig = signPayload(payload);
  return `${payload}.${sig}`;
}

export function verifySessionToken(token: string | undefined): { username: string } | null {
  if (!token || typeof token !== "string") return null;
  const dot = token.indexOf(".");
  if (dot <= 0) return null;
  const payload = token.slice(0, dot);
  const sig = token.slice(dot + 1);
  const expected = signPayload(payload);
  try {
    const sigBuf = Buffer.from(sig);
    const expBuf = Buffer.from(expected);
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return null;
    }
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as {
      u?: string;
      exp?: number;
    };
    if (!data.u || typeof data.exp !== "number" || Date.now() > data.exp) {
      return null;
    }
    return { username: String(data.u) };
  } catch {
    return null;
  }
}

export function createCsrfToken(): string {
  const nonce = crypto.randomBytes(16).toString("hex");
  const sig = signPayload(`csrf:${nonce}`);
  return `${nonce}.${sig}`;
}

export function verifyCsrfTokenPair(
  cookieToken: string | undefined,
  headerToken: string | undefined
): boolean {
  if (!cookieToken || !headerToken) return false;
  const a = Buffer.from(String(cookieToken));
  const b = Buffer.from(String(headerToken));
  if (a.length !== b.length || a.length < 16) return false;
  if (!crypto.timingSafeEqual(a, b)) return false;

  const dot = cookieToken.indexOf(".");
  if (dot <= 0) return false;
  const nonce = cookieToken.slice(0, dot);
  const sig = cookieToken.slice(dot + 1);
  const expected = signPayload(`csrf:${nonce}`);
  const sA = Buffer.from(sig);
  const sB = Buffer.from(expected);
  return sA.length === sB.length && crypto.timingSafeEqual(sA, sB);
}

export function parseRawCookieString(raw: string | undefined): Record<string, string> {
  if (!raw) return {};
  const out: Record<string, string> = {};
  for (const part of raw.split(";")) {
    const eq = part.indexOf("=");
    if (eq <= 0) continue;
    const key = part.slice(0, eq).trim();
    const val = part.slice(eq + 1).trim();
    if (key) {
      try {
        out[key] = decodeURIComponent(val);
      } catch {
        out[key] = val;
      }
    }
  }
  return out;
}

export function parseCookies(req: Request): Record<string, string> {
  return parseRawCookieString(req.headers.cookie);
}

export function setAppCookie(
  req: Request,
  res: Response,
  name: string,
  value: string,
  maxAgeSec: number
): void {
  const https = isHttpsRequest(req);
  const attrs = [
    `${name}=${encodeURIComponent(value)}`,
    "Path=/",
    `Max-Age=${Math.max(0, Math.floor(maxAgeSec))}`,
    "HttpOnly",
  ];
  if (https) {
    attrs.push("Secure", "SameSite=None", "Partitioned");
  } else {
    attrs.push("SameSite=Lax");
  }
  const existing = res.getHeader("Set-Cookie");
  const nextVal = attrs.join("; ");
  if (Array.isArray(existing)) {
    res.setHeader("Set-Cookie", [...existing, nextVal]);
  } else if (typeof existing === "string" && existing) {
    res.setHeader("Set-Cookie", [existing, nextVal]);
  } else {
    res.setHeader("Set-Cookie", nextVal);
  }
}

export function clearAppCookie(req: Request, res: Response, name: string): void {
  setAppCookie(req, res, name, "", 0);
}

export function securityHeadersMiddleware(req: Request, res: Response, next: NextFunction): void {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Permissions-Policy", "microphone=(self), camera=(self), geolocation=()");
  if (req.path.startsWith("/api/")) {
    res.setHeader("Cache-Control", "no-store");
  }
  next();
}

export function sameOriginAndCsrfMiddleware(req: Request, res: Response, next: NextFunction): void {
  if (!["POST", "PUT", "PATCH", "DELETE"].includes(req.method.toUpperCase())) {
    next();
    return;
  }

  // Verify Origin/Referer matches host when present
  const originHeader = req.headers.origin || req.headers.referer;
  if (originHeader) {
    try {
      const originHost = new URL(String(originHeader)).host.toLowerCase();
      const expectedHost = String(req.headers["x-forwarded-host"] || req.headers.host || "").toLowerCase();
      if (expectedHost && originHost !== expectedHost) {
        res.status(403).json({ error: "Cross-site requests are not allowed." });
        return;
      }
    } catch {
      res.status(403).json({ error: "Invalid request origin." });
      return;
    }
  }

  const cookies = parseCookies(req);
  const cookieToken = cookies[CSRF_COOKIE_NAME];
  const headerToken = req.get("X-CSRF-Token");

  if (!verifyCsrfTokenPair(cookieToken, headerToken)) {
    res.status(403).json({
      error: "Your security token expired or is missing. Refresh the page and try again.",
    });
    return;
  }

  next();
}

// Pluggable sliding-window rate limiter interface supporting in-memory or Redis/distributed adapters
export interface RateLimitResult {
  allowed: boolean;
  retryAfterSec: number;
}

export interface RateLimiterBackend {
  check(key: string, limit: number, windowMs?: number, nowMs?: number): RateLimitResult | Promise<RateLimitResult>;
  reset(): void | Promise<void>;
}

export class RateLimiter implements RateLimiterBackend {
  private hits = new Map<string, number[]>();
  private lastPrune = Date.now();

  check(key: string, limit: number, windowMs = 60_000, nowMs = Date.now()): RateLimitResult {
    const cutoff = nowMs - windowMs;
    const arr = (this.hits.get(key) || []).filter((t) => t > cutoff);
    if (arr.length >= limit) {
      const oldest = arr[0];
      const retryAfterSec = Math.max(1, Math.ceil((oldest + windowMs - nowMs) / 1000));
      this.hits.set(key, arr);
      return { allowed: false, retryAfterSec };
    }
    arr.push(nowMs);
    this.hits.set(key, arr);

    if (nowMs - this.lastPrune > 300_000) {
      this.lastPrune = nowMs;
      for (const [k, list] of this.hits.entries()) {
        if (!list.length || list[list.length - 1] <= cutoff) {
          this.hits.delete(k);
        }
      }
    }
    return { allowed: true, retryAfterSec: 0 };
  }

  reset(): void {
    this.hits.clear();
  }
}

export class SqlRateLimiter implements RateLimiterBackend {
  private readonly checkFn: (
    key: string,
    limit: number,
    windowMs: number,
    nowMs: number
  ) => Promise<RateLimitResult>;
  private readonly resetFn: () => Promise<void>;

  constructor(
    checkFn: (key: string, limit: number, windowMs: number, nowMs: number) => Promise<RateLimitResult>,
    resetFn: () => Promise<void>
  ) {
    this.checkFn = checkFn;
    this.resetFn = resetFn;
  }

  check(key: string, limit: number, windowMs = 60_000, nowMs = Date.now()): Promise<RateLimitResult> {
    return this.checkFn(key, limit, windowMs, nowMs);
  }

  reset(): Promise<void> {
    return this.resetFn();
  }
}

export let routeLimiter: RateLimiterBackend = new RateLimiter();

export function setDistributedRateLimiter(backend: RateLimiterBackend): void {
  routeLimiter = backend;
}

const ROUTE_GROUPS: Record<string, { group: string; defaultLimit: number }> = {
  "/api/chat": { group: "chat", defaultLimit: 18 },
  "/api/translate": { group: "translate", defaultLimit: 20 },
  "/api/tts": { group: "tts", defaultLimit: 30 },
  "/api/scam": { group: "scam", defaultLimit: 25 },
  "/api/login": { group: "auth", defaultLimit: 10 },
  "/api/register": { group: "auth", defaultLimit: 10 },
  "/api/account/delete": { group: "auth", defaultLimit: 8 },
  "/api/feedback": { group: "feedback", defaultLimit: 8 },
  "/api/caregiver/links": { group: "caregiver", defaultLimit: 20 },
  "/api/caregiver/review": { group: "caregiver", defaultLimit: 30 },
  "/api/caregiver/status": { group: "caregiver", defaultLimit: 40 },
};

export async function rateLimitMiddleware(req: Request, res: Response, next: NextFunction): Promise<void> {
  if (process.env.RATELIMIT_ENABLED === "0") {
    next();
    return;
  }
  const routeMeta = ROUTE_GROUPS[req.path];
  if (!routeMeta) {
    next();
    return;
  }
  const envVal = Number(process.env[`RATELIMIT_${routeMeta.group.toUpperCase()}`]);
  const limit = Number.isFinite(envVal) && envVal >= 1 ? Math.floor(envVal) : routeMeta.defaultLimit;
  const ip =
    String(req.headers["x-forwarded-for"] || req.ip || "local")
      .split(",")[0]
      .trim() || "local";
  const result = await routeLimiter.check(`${ip}:${routeMeta.group}`, limit);
  if (!result.allowed) {
    res.setHeader("Retry-After", String(result.retryAfterSec));
    logger.warn("security.rate_limit_exceeded", { ip, group: routeMeta.group });
    res.status(429).json({
      error: "Too many requests. Please wait a little and try again.",
      retry_after: result.retryAfterSec,
    });
    return;
  }
  next();
}

// WebSocket origin check + connection limiter
export function verifyWsOrigin(req: http.IncomingMessage): { ok: boolean; reason?: string } {
  const originHeader = req.headers.origin;
  const hostHeader = String(req.headers["x-forwarded-host"] || req.headers.host || "").toLowerCase();
  if (!originHeader) {
    // Allow non-browser / same-process local requests only in non-production
    if (IS_PROD) {
      return { ok: false, reason: "Missing Origin header" };
    }
    return { ok: true };
  }
  try {
    const originHost = new URL(originHeader).host.toLowerCase();
    if (hostHeader && originHost !== hostHeader) {
      return { ok: false, reason: `Origin mismatch (${originHost})` };
    }
    return { ok: true };
  } catch {
    return { ok: false, reason: "Malformed Origin header" };
  }
}

export class WsConnectionTracker {
  private activePerIp = new Map<string, number>();
  private totalActive = 0;
  private readonly maxPerIp: number;
  private readonly maxTotal: number;

  constructor(maxPerIp = 5, maxTotal = 100) {
    this.maxPerIp = maxPerIp;
    this.maxTotal = maxTotal;
  }

  acquire(ip: string): { ok: boolean; reason?: string } {
    if (this.totalActive >= this.maxTotal) {
      return { ok: false, reason: "Server voice capacity reached. Please retry shortly." };
    }
    const count = this.activePerIp.get(ip) || 0;
    if (count >= this.maxPerIp) {
      return { ok: false, reason: "Too many active voice sessions from this device." };
    }
    this.activePerIp.set(ip, count + 1);
    this.totalActive += 1;
    return { ok: true };
  }

  release(ip: string): void {
    const count = this.activePerIp.get(ip) || 0;
    if (count <= 1) {
      this.activePerIp.delete(ip);
    } else {
      this.activePerIp.set(ip, count - 1);
    }
    this.totalActive = Math.max(0, this.totalActive - 1);
  }

  getActiveCount(): number {
    return this.totalActive;
  }
}

export const wsTracker = new WsConnectionTracker();

// SSRF protection: reject private, loopback, link-local, and metadata IPs/hosts
export function isPrivateOrReservedIp(ip: string): boolean {
  const clean = ip.replace(/^::ffff:/i, "").toLowerCase();
  if (!clean) return true;
  if (clean === "::1" || clean === "::" || clean.startsWith("fe80:") || clean.startsWith("fc") || clean.startsWith("fd")) {
    return true;
  }
  if (net.isIPv4(clean)) {
    const parts = clean.split(".").map((n) => Number(n));
    if (parts.length !== 4) return true;
    const [a, b] = parts;
    if (a === 0 || a === 10 || a === 127) return true;
    if (a === 169 && b === 254) return true; // link-local / cloud metadata 169.254.169.254
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 100 && b >= 64 && b <= 127) return true; // CGNAT
    if (a >= 224) return true; // multicast / reserved
  }
  return false;
}

export async function validatePublicHttpUrl(rawUrl: string): Promise<{
  ok: boolean;
  reason?: string;
  parsed?: URL;
}> {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return { ok: false, reason: "Invalid URL syntax" };
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return { ok: false, reason: "Only http and https links can be inspected" };
  }
  const host = parsed.hostname.toLowerCase().replace(/\.$/, "");
  if (
    !host ||
    host === "localhost" ||
    host.endsWith(".localhost") ||
    host.endsWith(".local") ||
    host.endsWith(".internal")
  ) {
    return { ok: false, reason: "Internal or localhost URLs are blocked" };
  }
  if (net.isIP(host)) {
    if (isPrivateOrReservedIp(host)) {
      return { ok: false, reason: "Private or reserved IP addresses are blocked" };
    }
    return { ok: true, parsed };
  }
  try {
    const records = await dns.lookup(host, { all: true });
    if (!records.length || records.some((r) => isPrivateOrReservedIp(r.address))) {
      return { ok: false, reason: "Host resolves to a private or unreachable network address" };
    }
    return { ok: true, parsed };
  } catch {
    return { ok: false, reason: "Domain name could not be resolved" };
  }
}
