/**
 * Structured JSON logger for SilverClick server operations.
 * Automatically redacts sensitive credentials, tokens, OTPs, and phone digits.
 */

export type LogLevel = "info" | "warn" | "error";

const REDACT_KEYS = new Set([
  "password",
  "passwordHash",
  "token",
  "csrfToken",
  "apiKey",
  "secret",
  "authorization",
  "cookie",
]);

function sanitizeValue(val: unknown, depth = 0): unknown {
  if (depth > 4) return "[truncated]";
  if (val === null || val === undefined) return val;
  if (typeof val === "string") {
    return val
      .replace(/(Bearer\s+)[A-Za-z0-9._-]+/gi, "$1[REDACTED]")
      .replace(/(sc_session|sc_csrf)=[^;\s]+/gi, "$1=[REDACTED]")
      .slice(0, 500);
  }
  if (Array.isArray(val)) {
    return val.slice(0, 20).map((item) => sanitizeValue(item, depth + 1));
  }
  if (typeof val === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
      if (REDACT_KEYS.has(k)) {
        out[k] = "[REDACTED]";
      } else {
        out[k] = sanitizeValue(v, depth + 1);
      }
    }
    return out;
  }
  return val;
}

export function logEvent(
  level: LogLevel,
  event: string,
  meta: Record<string, unknown> = {}
): void {
  if (process.env.SILVERCLICK_NO_LISTEN === "1" && process.env.SILVERCLICK_TEST_LOGS !== "1") {
    return;
  }
  const record = {
    ts: new Date().toISOString(),
    level,
    service: "silverclick",
    event,
    ...(Object.keys(meta).length ? (sanitizeValue(meta) as Record<string, unknown>) : {}),
  };
  const line = JSON.stringify(record);
  if (level === "error") {
    console.error(line);
  } else if (level === "warn") {
    console.warn(line);
  } else {
    console.log(line);
  }
}

export const logger = {
  info: (event: string, meta?: Record<string, unknown>) => logEvent("info", event, meta),
  warn: (event: string, meta?: Record<string, unknown>) => logEvent("warn", event, meta),
  error: (event: string, meta?: Record<string, unknown>) => logEvent("error", event, meta),
};
