import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import http from "node:http";

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "silverclick-test-"));
process.env.SILVERCLICK_NO_LISTEN = "1";
process.env.SILVERCLICK_DATA_DIR = tmpDir;
process.env.OPENPHISH_ENABLED = "0";
process.env.SILVERCLICK_URL_PROBE = "0";
process.env.RATELIMIT_ENABLED = "0";

let server: http.Server;
let baseUrl = "";

async function requestWithJar(
  jar: Map<string, string>,
  reqPath: string,
  init: RequestInit = {}
): Promise<{ status: number; json: Record<string, unknown> }> {
  const headers = new Headers(init.headers || {});
  if (jar.size > 0) {
    headers.set(
      "Cookie",
      Array.from(jar.entries())
        .map(([k, v]) => `${k}=${encodeURIComponent(v)}`)
        .join("; ")
    );
  }
  const res = await fetch(`${baseUrl}${reqPath}`, { ...init, headers });
  const setCookies = res.headers.getSetCookie ? res.headers.getSetCookie() : [];
  for (const rawCookie of setCookies) {
    const first = rawCookie.split(";")[0];
    const eq = first.indexOf("=");
    if (eq > 0) {
      const name = first.slice(0, eq).trim();
      const val = decodeURIComponent(first.slice(eq + 1).trim());
      if (!val || /Max-Age=0\b/i.test(rawCookie)) {
        jar.delete(name);
      } else {
        jar.set(name, val);
      }
    }
  }
  const json = (await res.json()) as Record<string, unknown>;
  return { status: res.status, json };
}

before(async () => {
  const { createApp } = await import("../server.ts");
  // Keep API integration tests deterministic and offline without external AI network calls
  delete process.env.GEMINI_API_KEY;
  process.env.OLLAMA_URL = "http://127.0.0.1:19999";
  const app = createApp();
  server = http.createServer(app);
  await new Promise<void>((resolve) => {
    server.listen(0, "127.0.0.1", () => {
      const addr = server.address();
      if (addr && typeof addr === "object") {
        baseUrl = `http://127.0.0.1:${addr.port}`;
      }
      resolve();
    });
  });
});

after(async () => {
  if (server) {
    server.closeAllConnections?.();
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
  fs.rmSync(tmpDir, { recursive: true, force: true });
});

test("health, status, AI providers, threat DB status, alerts, and JSON 404 endpoints respond reliably", async () => {
  const hRes = await fetch(`${baseUrl}/api/health`);
  assert.equal(hRes.status, 200);
  const hJson = (await hRes.json()) as { ok: boolean; status: string };
  assert.equal(hJson.ok, true);
  assert.equal(hJson.status, "healthy");

  const pRes = await fetch(`${baseUrl}/api/ai/providers`);
  assert.equal(pRes.status, 200);
  const pJson = (await pRes.json()) as { gemini: { model: string }; ollama: { model: string } };
  assert.equal(pJson.gemini.model, "gemini-4-hydrogen");
  assert.ok(pJson.ollama.model);

  const threatRes = await fetch(`${baseUrl}/api/threat-db`);
  assert.equal(threatRes.status, 200);
  const threatJson = (await threatRes.json()) as {
    threat_db: { nextScheduledRefresh: string };
    verified_domains: { sbi: string[] };
  };
  assert.ok(threatJson.threat_db.nextScheduledRefresh);
  assert.ok(Array.isArray(threatJson.verified_domains.sbi));

  const aRes = await fetch(`${baseUrl}/api/alerts?lang=hi`);
  assert.equal(aRes.status, 200);
  const aJson = (await aRes.json()) as { alerts: Array<{ id: string }> };
  assert.ok(aJson.alerts.length >= 3);

  const missingRes = await fetch(`${baseUrl}/api/does-not-exist`);
  assert.equal(missingRes.status, 404);
  assert.ok((missingRes.headers.get("content-type") || "").includes("application/json"));
});

test("strict opt-in privacy consent defaults to false before user consent", async () => {
  const jar = new Map<string, string>();
  const consentRes = await requestWithJar(jar, "/api/consent");
  assert.equal(consentRes.status, 200);
  const consent = consentRes.json.consent as {
    analyticsOptIn: boolean;
    voiceAiOptIn: boolean;
    remoteLookupOptIn: boolean;
  };
  assert.equal(consent.analyticsOptIn, false);
  assert.equal(consent.voiceAiOptIn, false);
  assert.equal(consent.remoteLookupOptIn, false);
});

test("WebSocket origin validation and per-IP connection tracking enforce limits", async () => {
  const { verifyWsOrigin, WsConnectionTracker } = await import("../server/security.ts");
  const validReq = {
    headers: { origin: "https://silverclick.example", host: "silverclick.example" },
  } as unknown as http.IncomingMessage;
  assert.equal(verifyWsOrigin(validReq).ok, true);

  const badReq = {
    headers: { origin: "https://evil.example", host: "silverclick.example" },
  } as unknown as http.IncomingMessage;
  assert.equal(verifyWsOrigin(badReq).ok, false);

  const tracker = new WsConnectionTracker(2, 3);
  assert.equal(tracker.acquire("1.2.3.4").ok, true);
  assert.equal(tracker.acquire("1.2.3.4").ok, true);
  assert.equal(tracker.acquire("1.2.3.4").ok, false);
  assert.equal(tracker.getActiveCount(), 2);
  tracker.release("1.2.3.4");
  assert.equal(tracker.getActiveCount(), 1);
  assert.equal(tracker.acquire("1.2.3.4").ok, true);
});

test("store creates SHA-256 verified backups and verifies backup integrity", async () => {
  const { createIsolatedStoreForTest } = await import("../server/store.ts");
  const testDbFile = path.join(tmpDir, "isolated.db.json");
  const isolated = createIsolatedStoreForTest(testDbFile);
  await isolated.addFeedback("Sample senior feedback");
  const verification = await isolated.createBackupSnapshot();
  assert.equal(verification.ok, true);
  assert.ok(verification.sha256.length === 64);

  const backupFullPath = path.join(tmpDir, "backups", verification.file);
  const recheck = await isolated.verifyBackupIntegrity(backupFullPath, verification.sha256);
  assert.equal(recheck.ok, true);
});

test("CSRF middleware blocks mutations without token and accepts valid account + progress + consent + scam scan lifecycle", async () => {
  const jar = new Map<string, string>();

  // 1. Missing CSRF token returns 403
  const blocked = await requestWithJar(jar, "/api/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ display_name: "Asha", username: "asha_test", password: "Password@123" }),
  });
  assert.equal(blocked.status, 403);

  // 2. Fetch signed CSRF token
  const csrfRes = await requestWithJar(jar, "/api/csrf");
  assert.equal(csrfRes.status, 200);
  const csrfToken = String(csrfRes.json.token || "");
  assert.ok(csrfToken.includes("."));

  // 3. Register new account
  const reg = await requestWithJar(jar, "/api/register", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-CSRF-Token": csrfToken },
    body: JSON.stringify({ display_name: "Asha", username: "asha_test", password: "Password@123" }),
  });
  assert.equal(reg.status, 200);
  assert.equal((reg.json.user as { username: string }).username, "asha_test");

  // 4. Sync progress including new scamcall, upitrap, and preferred_lang
  const progSave = await requestWithJar(jar, "/api/progress", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-CSRF-Token": csrfToken },
    body: JSON.stringify({
      progress: {
        scores: { safe: 100 },
        practice_count: 2,
        completed_practices: ["scamcall", "upitrap"],
        preferred_lang: "kn",
        history: ["Completed Scam Call Drill"],
      },
    }),
  });
  assert.equal(progSave.status, 200);
  const prog = progSave.json.progress as {
    scores: Record<string, number>;
    completed_practices: string[];
    preferred_lang?: string;
  };
  assert.equal(prog.scores.safe, 100);
  assert.deepEqual(prog.completed_practices, ["scamcall", "upitrap"]);
  assert.equal(prog.preferred_lang, "kn");

  // 5. Consent toggle & unified live scam screening (with QR + APK signals) + safety report
  const consentSave = await requestWithJar(jar, "/api/consent", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-CSRF-Token": csrfToken },
    body: JSON.stringify({
      analyticsOptIn: true,
      voiceAiOptIn: true,
      remoteLookupOptIn: false,
    }),
  });
  assert.equal(consentSave.status, 200);

  const scamRes = await requestWithJar(jar, "/api/scam", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-CSRF-Token": csrfToken },
    body: JSON.stringify({
      message: "URGENT: Your bank KYC is suspended! Share OTP immediately or visit http://sbi-kyc.xyz/login",
      qrPayload: "upi://collect?pa=bonus@ybl&am=5000",
      apkMeta: {
        fileName: "sbi-support.apk",
        permissions: ["RECEIVE_SMS"],
        hasSigningCert: false,
      },
      lang: "en",
    }),
  });
  assert.equal(scamRes.status, 200);
  assert.ok(Number(scamRes.json.risk_score) >= 65);
  assert.ok(["high", "critical"].includes(String(scamRes.json.risk_level)));
  assert.ok(Number(scamRes.json.confidence_score) >= 60);
  assert.ok(Array.isArray(scamRes.json.evidence));
  assert.ok(Array.isArray(scamRes.json.recommended_actions));
  assert.equal((scamRes.json.apk_analysis as { neverAutoInstalled?: boolean }).neverAutoInstalled, true);
  assert.equal((scamRes.json.qr_analysis as { requiresWarningBeforeOpen?: boolean }).requiresWarningBeforeOpen, true);
  assert.ok(scamRes.json.risk_breakdown);

  const reportRes = await requestWithJar(jar, "/api/reports/safety");
  assert.equal(reportRes.status, 200);
  const rep = reportRes.json.report as { total_scans: number; threats_blocked: number };
  assert.ok(rep.total_scans >= 1);
  assert.ok(rep.threats_blocked >= 1);

  // 6. Export user data
  const exportRes = await requestWithJar(jar, "/api/account/export");
  assert.equal(exportRes.status, 200);
  assert.equal(exportRes.json.export_version, 2);

  // 7. Logout & login again
  await requestWithJar(jar, "/api/logout", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-CSRF-Token": csrfToken },
    body: JSON.stringify({}),
  });
  const afterLogout = await requestWithJar(jar, "/api/account");
  assert.equal(afterLogout.json.user, null);

  const loginRes = await requestWithJar(jar, "/api/login", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-CSRF-Token": csrfToken },
    body: JSON.stringify({ username: "asha_test", password: "Password@123" }),
  });
  assert.equal(loginRes.status, 200);

  // 8. Account delete requires correct password
  const badDel = await requestWithJar(jar, "/api/account/delete", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-CSRF-Token": csrfToken },
    body: JSON.stringify({ password: "WrongPassword" }),
  });
  assert.equal(badDel.status, 401);

  const goodDel = await requestWithJar(jar, "/api/account/delete", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-CSRF-Token": csrfToken },
    body: JSON.stringify({ password: "Password@123" }),
  });
  assert.equal(goodDel.status, 200);
});

test("API /api/scam handles standalone phone numbers, clientOcrText fallback, APK isValidZip, unsafe QR, and input validation", async () => {
  const jar = new Map<string, string>();
  const csrfRes = await requestWithJar(jar, "/api/csrf");
  const csrfToken = String(csrfRes.json.token || "");

  // 1. Standalone phone number
  const phoneRes = await requestWithJar(jar, "/api/scam", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-CSRF-Token": csrfToken },
    body: JSON.stringify({ message: "9876543210", lang: "en" }),
  });
  assert.equal(phoneRes.status, 200);
  assert.equal(phoneRes.json.category_code, "phone");
  assert.equal((phoneRes.json.phone_signals as unknown[]).length, 1);

  // 2. Screenshot image without GEMINI_API_KEY triggers 503 ocr_unavailable, and clientOcrText succeeds
  const tinyPng =
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a8b8AAAAASUVORK5CYII=";
  const ocrMissingKey = await requestWithJar(jar, "/api/scam", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-CSRF-Token": csrfToken },
    body: JSON.stringify({ imageBase64: tinyPng, imageMimeType: "image/png", lang: "en" }),
  });
  assert.equal(ocrMissingKey.status, 503);
  assert.equal(ocrMissingKey.json.ocr_unavailable, true);

  const ocrFallbackOk = await requestWithJar(jar, "/api/scam", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-CSRF-Token": csrfToken },
    body: JSON.stringify({
      imageBase64: tinyPng,
      imageMimeType: "image/png",
      clientOcrText: "URGENT: Your bank KYC is suspended. Share OTP now.",
      lang: "en",
    }),
  });
  assert.equal(ocrFallbackOk.status, 200);
  assert.ok(Number(ocrFallbackOk.json.risk_score) >= 50);
  assert.ok(String(ocrFallbackOk.json.extracted_text || "").includes("OTP"));

  // 3. Reject unsupported SVG MIME & corrupted APK flag + unsafe QR
  const svgBlocked = await requestWithJar(jar, "/api/scam", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-CSRF-Token": csrfToken },
    body: JSON.stringify({ imageBase64: tinyPng, imageMimeType: "image/svg+xml", lang: "en" }),
  });
  assert.equal(svgBlocked.status, 400);

  const apkQrRes = await requestWithJar(jar, "/api/scam", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-CSRF-Token": csrfToken },
    body: JSON.stringify({
      qrPayload: "javascript:alert(1)",
      apkMeta: { fileName: "spoof.apk", isValidZip: false, hasSigningCert: false },
      lang: "en",
    }),
  });
  assert.equal(apkQrRes.status, 200);
  assert.equal((apkQrRes.json.qr_analysis as { payloadType?: string }).payloadType, "unsafe");
  assert.ok(Number(apkQrRes.json.risk_score) >= 85);

  // 4. Security / Input validation checks (Test 18)
  const weakReg = await requestWithJar(jar, "/api/register", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-CSRF-Token": csrfToken },
    body: JSON.stringify({ display_name: "A", username: "!!", password: "123" }),
  });
  assert.equal(weakReg.status, 400);

  const bigChat = await requestWithJar(jar, "/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-CSRF-Token": csrfToken },
    body: JSON.stringify({ question: "a".repeat(2100), lang: "en" }),
  });
  assert.equal(bigChat.status, 400);

  const unauthProg = await requestWithJar(jar, "/api/progress");
  assert.equal(unauthProg.status, 401);

  const crossOrigin = await requestWithJar(jar, "/api/chat", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-CSRF-Token": csrfToken,
      Origin: "https://evil-attacker.example",
    },
    body: JSON.stringify({ question: "Hello", lang: "en" }),
  });
  assert.equal(crossOrigin.status, 403);
});

test("Remote caregiver sync links create hashed token links, record decisions, and return status updates", async () => {
  const jar = new Map<string, string>();
  const csrfRes = await requestWithJar(jar, "/api/csrf");
  const csrfToken = String(csrfRes.json.token || "");

  // Create share link
  const created = await requestWithJar(jar, "/api/caregiver/links", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-CSRF-Token": csrfToken },
    body: JSON.stringify({
      familyName: "Meena Daughter",
      riskLevel: "high",
      riskScore: 82,
      category: "UPI Fraud",
      snippet: "Collect request from bonus@ybl for ₹5000",
    }),
  });
  assert.equal(created.status, 200);
  const rev = created.json.review as { id: string; token: string; decision: string };
  assert.ok(rev.id.startsWith("cr_"));
  assert.ok(rev.token.length >= 20);
  assert.equal(rev.decision, "pending");

  // Caregiver opens link with token
  const fetched = await requestWithJar(
    jar,
    `/api/caregiver/review?token=${encodeURIComponent(rev.token)}`
  );
  assert.equal(fetched.status, 200);
  assert.equal((fetched.json.review as { id: string }).id, rev.id);

  // Caregiver submits block decision
  const decided = await requestWithJar(jar, "/api/caregiver/review", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-CSRF-Token": csrfToken },
    body: JSON.stringify({
      token: rev.token,
      decision: "block",
      note: "Do not enter UPI PIN. Already blocked sender.",
    }),
  });
  assert.equal(decided.status, 200);
  assert.equal((decided.json.review as { decision: string }).decision, "block");

  // Senior app polls status using reviewId
  const statusRes = await requestWithJar(jar, "/api/caregiver/status", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-CSRF-Token": csrfToken },
    body: JSON.stringify({ reviewIds: [rev.id] }),
  });
  assert.equal(statusRes.status, 200);
  const statuses = statusRes.json.statuses as Array<{
    id: string;
    decision: string;
    caregiverNote: string;
  }>;
  assert.equal(statuses.length, 1);
  assert.equal(statuses[0].decision, "block");
  assert.equal(statuses[0].caregiverNote, "Do not enter UPI PIN. Already blocked sender.");

  // Invalid token returns 404
  const invalid = await requestWithJar(
    jar,
    "/api/caregiver/review?token=nonexistent_caregiver_token_123456"
  );
  assert.equal(invalid.status, 404);
});

test("SQLite WAL store migrates legacy JSON data and SqlRateLimiter persists hit windows", async () => {
  const { createIsolatedStoreForTest } = await import("../server/store.ts");
  const { SqlRateLimiter } = await import("../server/security.ts");

  const legacyPath = path.join(tmpDir, "legacy-migrate.db.json");
  fs.writeFileSync(
    legacyPath,
    JSON.stringify({
      users: {
        legacy_senior: {
          username: "legacy_senior",
          displayName: "Legacy Amma",
          passwordHash: "scrypt$abc$def",
          createdAt: "2026-01-01T00:00:00.000Z",
        },
      },
      progress: {
        legacy_senior: {
          scores: { phone: 100 },
          practice_count: 1,
          completed_practices: ["wifi"],
          history: ["Done Wi-Fi"],
          preferred_lang: "kn",
        },
      },
      feedback: [{ id: "fb1", message: "Helpful!", createdAt: "2026-01-01T00:00:00.000Z" }],
    }),
    "utf-8"
  );

  const migrated = createIsolatedStoreForTest(legacyPath);
  const stats = await migrated.getStats();
  assert.equal(stats.backend, "sqlite-wal");
  const user = await migrated.getUser("legacy_senior");
  assert.equal(user?.displayName, "Legacy Amma");
  const prog = await migrated.getProgress("legacy_senior");
  assert.equal(prog.preferred_lang, "kn");
  assert.equal(prog.scores.phone, 100);

  const limiter = new SqlRateLimiter(
    (k, l, w, n) => migrated.checkRateLimit(k, l, w, n),
    () => migrated.resetRateLimits()
  );
  const now = 1_700_000_100_000;
  assert.equal((await limiter.check("10.0.0.2:caregiver", 2, 60_000, now)).allowed, true);
  assert.equal((await limiter.check("10.0.0.2:caregiver", 2, 60_000, now + 100)).allowed, true);
  assert.equal((await limiter.check("10.0.0.2:caregiver", 2, 60_000, now + 200)).allowed, false);
  await limiter.reset();
  assert.equal((await limiter.check("10.0.0.2:caregiver", 2, 60_000, now + 300)).allowed, true);
});

test("SilverBot /api/chat rejects masked canned replies when unconfigured and runChatWithAiManager supports open-domain Q&A with search grounding", async () => {
  const jar = new Map<string, string>();
  const csrfRes = await requestWithJar(jar, "/api/csrf");
  const csrfToken = String(csrfRes.json.token || "");

  // Without Gemini key or Ollama, /api/chat returns 503 instead of masking with canned safety scripts
  const unconfigured = await requestWithJar(jar, "/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-CSRF-Token": csrfToken },
    body: JSON.stringify({ question: "Why is the sky blue?", lang: "en" }),
  });
  assert.equal(unconfigured.status, 503);
  assert.match(String(unconfigured.json.error || ""), /not configured/i);

  const { runChatWithAiManager } = await import("../server/aiManager.ts");
  const prevKey = process.env.GEMINI_API_KEY;
  process.env.GEMINI_API_KEY = "test-stub-gemini-key";
  let capturedCall: Record<string, unknown> | null = null;
  const mockAi = {
    models: {
      generateContent: async (args: Record<string, unknown>) => {
        capturedCall = args;
        return {
          text: "The sky looks blue because shorter blue wavelengths scatter more in Earth's atmosphere.",
          candidates: [
            {
              groundingMetadata: {
                groundingChunks: [
                  { web: { uri: "https://spaceplace.nasa.gov/blue-sky/en/", title: "NASA Space Place" } },
                ],
              },
            },
          ],
        };
      },
    },
  };

  try {
    const reply = await runChatWithAiManager({
      ai: mockAi as never,
      question: "Why is the sky blue?",
      lang: "en",
      history: [
        { role: "user", content: "Hello!" },
        { role: "assistant", content: "Hi! Ask me anything." },
      ],
      mode: "normal",
      preferredProvider: "gemini",
    });

    assert.equal(reply.engine, "gemini-4-hydrogen");
    assert.ok(reply.answer.includes("shorter blue wavelengths"));
    assert.equal(reply.sources?.length, 1);
    assert.equal(reply.sources?.[0].title, "NASA Space Place");

    const callConfig = (capturedCall as { config?: { systemInstruction?: string; tools?: unknown[] } } | null)?.config;
    assert.ok(callConfig?.systemInstruction?.includes("Answer ANY question"));
    assert.deepEqual(callConfig?.tools, [{ googleSearch: {} }]);

    const contents = (capturedCall as { contents?: Array<{ role: string; parts: Array<{ text: string }> }> } | null)
      ?.contents;
    assert.equal(contents?.length, 3);
    assert.equal(contents?.[0].role, "user");
    assert.equal(contents?.[1].role, "model");
    assert.equal(contents?.[2].role, "user");
    assert.equal(contents?.[2].parts[0].text, "Why is the sky blue?");
  } finally {
    if (prevKey === undefined) {
      delete process.env.GEMINI_API_KEY;
    } else {
      process.env.GEMINI_API_KEY = prevKey;
    }
  }
});

test("Read Aloud languages support script detection, display name resolution, and translation across all configured locales", async () => {
  const { resolveLanguageDisplayName, runTranslateWithAiManager } = await import("../server/aiManager.ts");
  const { detectScriptLanguageBase } = await import("../server/tts.ts");
  const { READ_ALOUD_LANGUAGES } = await import("../src/data/i18n.ts");

  assert.ok(READ_ALOUD_LANGUAGES.length >= 21);
  for (const item of READ_ALOUD_LANGUAGES) {
    const resolved = resolveLanguageDisplayName(item.code);
    assert.ok(resolved && resolved !== item.code, `Missing language name for ${item.code}`);
  }
  assert.equal(resolveLanguageDisplayName("it-IT"), "Italian");

  assert.equal(detectScriptLanguageBase("ನಮಸ್ಕಾರ"), "kn");
  assert.equal(detectScriptLanguageBase("నమస్కారం"), "te");
  assert.equal(detectScriptLanguageBase("السلام علیکم ٹیسٹ"), "ur");
  assert.equal(detectScriptLanguageBase("こんにちは"), "ja");
  assert.equal(detectScriptLanguageBase("안녕하세요"), "ko");
  assert.equal(detectScriptLanguageBase("你好世界"), "zh");

  const prevKey = process.env.GEMINI_API_KEY;
  process.env.GEMINI_API_KEY = "test-stub-gemini-key";
  let lastPrompt = "";
  const mockAi = {
    models: {
      generateContent: async (args: { contents: string }) => {
        lastPrompt = String(args.contents || "");
        return { text: "నమస్కారం" };
      },
    },
  };

  try {
    const translated = await runTranslateWithAiManager({
      ai: mockAi as never,
      text: "Hello",
      sourceLang: "en",
      targetLang: "te",
      preferredProvider: "gemini",
    });
    assert.equal(translated.text, "నమస్కారం");
    assert.ok(lastPrompt.includes("Telugu"), `Expected Telugu in prompt, got: ${lastPrompt}`);
  } finally {
    if (prevKey === undefined) {
      delete process.env.GEMINI_API_KEY;
    } else {
      process.env.GEMINI_API_KEY = prevKey;
    }
  }

  const jar = new Map<string, string>();
  const csrfRes = await requestWithJar(jar, "/api/csrf");
  const csrfToken = String(csrfRes.json.token || "");
  const ttsUnconfigured = await requestWithJar(jar, "/api/tts", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-CSRF-Token": csrfToken },
    body: JSON.stringify({ text: "Hello", targetLangCode: "te-IN" }),
  });
  assert.equal(ttsUnconfigured.status, 503);

  const batchBad = await requestWithJar(jar, "/api/translate-batch", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-CSRF-Token": csrfToken },
    body: JSON.stringify({ texts: [], target_lang: "te-IN" }),
  });
  assert.equal(batchBad.status, 400);

  const batchUnconfigured = await requestWithJar(jar, "/api/translate-batch", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-CSRF-Token": csrfToken },
    body: JSON.stringify({ texts: ["Welcome!", "Start Learning"], target_lang: "te-IN" }),
  });
  assert.equal(batchUnconfigured.status, 503);

  const { runTranslateBatchWithAiManager } = await import("../server/aiManager.ts");
  process.env.GEMINI_API_KEY = "test-stub-gemini-key";
  let batchPrompt = "";
  const mockBatchAi = {
    models: {
      generateContent: async (args: { contents: string }) => {
        batchPrompt = String(args.contents || "");
        return {
          text: JSON.stringify({
            translations: ["ಸ್ವಾಗತ!", "ಕಲಿಕೆಯನ್ನು ಪ್ರಾರಂಭಿಸಿ"],
          }),
        };
      },
    },
  };
  try {
    const batchRes = await runTranslateBatchWithAiManager({
      ai: mockBatchAi as never,
      texts: ["Welcome!", "Start Learning"],
      sourceLang: "en",
      targetLang: "kn-IN",
      preferredProvider: "gemini",
    });
    assert.deepEqual(batchRes.translations, ["ಸ್ವಾಗತ!", "ಕಲಿಕೆಯನ್ನು ಪ್ರಾರಂಭಿಸಿ"]);
    assert.ok(batchPrompt.includes("Kannada"));
  } finally {
    if (prevKey === undefined) {
      delete process.env.GEMINI_API_KEY;
    } else {
      process.env.GEMINI_API_KEY = prevKey;
    }
  }
});

test("SilverClickStore persists and retrieves translation cache entries across languages", async () => {
  const { createIsolatedStoreForTest } = await import("../server/store.ts");
  const cacheDbPath = path.join(tmpDir, "translation-cache-test.sqlite");
  const isolated = createIsolatedStoreForTest(cacheDbPath);

  await isolated.saveCachedTranslations("te", [
    { source: "Welcome!", translated: "స్వాగతం!" },
    { source: "Start Learning", translated: "నేర్చుకోవడం ప్రారంభించండి" },
  ]);

  const hitMap = await isolated.getCachedTranslations("te", [
    "Welcome!",
    "Start Learning",
    "Untranslated Key",
  ]);
  assert.equal(hitMap.get("Welcome!"), "స్వాగతం!");
  assert.equal(hitMap.get("Start Learning"), "నేర్చుకోవడం ప్రారంభించండి");
  assert.equal(hitMap.has("Untranslated Key"), false);

  const otherLangMap = await isolated.getCachedTranslations("mr", ["Welcome!"]);
  assert.equal(otherLangMap.size, 0);
  await isolated.close();
});


