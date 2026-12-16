import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import express from "express";
import { chromium } from "playwright";

const distDir = path.resolve(process.cwd(), "dist");
if (!fs.existsSync(path.join(distDir, "index.html"))) {
  console.error("dist/index.html not found. Run `npm run build` before `npm run test:e2e`.");
  process.exit(1);
}

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "silverclick-e2e-"));
process.env.SILVERCLICK_NO_LISTEN = "1";
process.env.SILVERCLICK_DATA_DIR = tmpDir;
process.env.OPENPHISH_ENABLED = "0";
process.env.SILVERCLICK_URL_PROBE = "0";
process.env.RATELIMIT_ENABLED = "0";
delete process.env.GEMINI_API_KEY;

async function main() {
  const { createApp } = await import("../../server.ts");
  const app = createApp();
  app.use(express.static(distDir));
  app.get("*", (_req, res) => {
    res.sendFile(path.join(distDir, "index.html"));
  });

  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const addr = server.address();
  if (!addr || typeof addr !== "object") {
    throw new Error("Failed to bind E2E HTTP server");
  }
  const baseUrl = `http://127.0.0.1:${addr.port}`;

  const fallbackHeadless = "/ms-playwright/chrome-headless-shell-linux64/chrome-headless-shell";
  const browser = await chromium.launch({
    headless: true,
    ...(fs.existsSync(chromium.executablePath())
      ? {}
      : fs.existsSync(fallbackHeadless)
      ? { executablePath: fallbackHeadless }
      : {}),
  });

  try {
    // 1. Desktop flow: Dark Mode & High Contrast, Offline Cache UI, 5-Question Quiz, Scam Checker (QR + Guide + Downloads), Remote Caregiver Sync, SOS
    const context = await browser.newContext({
      viewport: { width: 1280, height: 800 },
      acceptDownloads: true,
    });
    const page = await context.newPage();

    const pageErrors: string[] = [];
    const unexpected5xx: string[] = [];
    page.on("pageerror", (err) => pageErrors.push(err.message));
    page.on("response", (res) => {
      if (res.status() >= 500 && !(res.status() === 503 && res.url().includes("/api/chat"))) {
        unexpected5xx.push(`${res.status()} ${res.url()}`);
      }
    });

    await page.goto(baseUrl, { waitUntil: "networkidle" });
    await page.getByRole("heading", { name: /Welcome!/i }).first().waitFor();

    // Check dark mode & high contrast toggles in footer
    await page.getByRole("button", { name: /Dark Mode/i }).first().click();
    await page.waitForFunction(() => document.documentElement.classList.contains("dark"));
    await page.getByRole("button", { name: /High Contrast/i }).first().click();
    await page.waitForFunction(() => document.body.classList.contains("contrast-mode"));

    // Open Privacy & Consent Modal and confirm Offline Regional OCR & Font Pack card
    await page.getByRole("button", { name: /Privacy & Consent/i }).click();
    await page.getByRole("heading", { name: /Privacy Policy & Consent Controls/i }).waitFor();
    await page.getByText(/Offline Regional OCR & Font Pack/i).waitFor();
    await page.getByRole("button", { name: /^Close$/i }).first().click();

    // Verify VoiceDock exposes all Read Aloud languages, translates the complete page, and uses built-in web voice-over directly
    const readLangSelect = page
      .getByRole("region", { name: /Voice controls|ಧ್ವನಿ ನಿಯಂತ್ರಣ/i })
      .getByRole("combobox")
      .first();
    const optionValues = await readLangSelect.locator("option").evaluateAll((opts) =>
      opts.map((o) => (o as HTMLOptionElement).value)
    );
    for (const code of ["en-IN", "kn-IN", "ta-IN", "hi-IN", "te-IN", "mr-IN", "es-ES", "ja-JP", "ko-KR", "zh-CN"]) {
      assert.ok(optionValues.includes(code), `Expected Read Aloud language option ${code}`);
    }

    // Native built-in Kannada via Read Aloud updates entire page
    await readLangSelect.selectOption("kn-IN");
    await page.getByRole("heading", { name: /ಸ್ವಾಗತ/i }).first().waitFor();

    // Non-4 language (Telugu) via Read Aloud translates complete page via /api/translate-batch & preserves RTL for Arabic
    await page.route("**/api/translate-batch", async (route) => {
      const body = route.request().postDataJSON() as { texts: string[]; target_lang: string };
      const prefix = String(body.target_lang || "").startsWith("ar") ? "[AR]" : "[TE]";
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          translations: (body.texts || []).map((t) => `${prefix} ${t}`),
          engine: "test-mock",
        }),
      });
    });

    await readLangSelect.selectOption("te-IN");
    await page.waitForFunction(() => document.documentElement.lang === "te-IN");
    await page.getByRole("heading", { name: /\[TE\] Welcome!/i }).first().waitFor({ timeout: 5000 });

    await readLangSelect.selectOption("ar-SA");
    await page.waitForFunction(
      () => document.documentElement.lang === "ar-SA" && document.documentElement.dir === "rtl"
    );

    // Restore back to English
    await readLangSelect.selectOption("auto");
    await page.unroute("**/api/translate-batch");
    await page.waitForFunction(
      () => document.documentElement.lang === "en" && document.documentElement.dir === "ltr"
    );
    await page.getByRole("heading", { name: /^Welcome!$/i }).first().waitFor();

    // Verify 5-question quiz & Answer Review
    await page.getByRole("button", { name: /Stay Safe from Scams/i }).first().click();
    await page.getByRole("button", { name: /Take the quiz/i }).click();
    const fieldsets = page.locator("fieldset");
    await fieldsets.first().waitFor();
    assert.equal(await fieldsets.count(), 5, "Expected 5 quiz questions in LessonView");
    for (let q = 0; q < 5; q++) {
      await fieldsets.nth(q).locator('input[type="radio"]').first().check();
    }
    await page.getByRole("button", { name: /^Submit$/i }).click();
    await page.getByText(/Your Score/i).waitFor();
    await page.getByText(/Answer Review/i).waitFor();

    // Verify SilverBot invites general questions and shows Retry when backend AI is unconfigured
    await page.getByRole("button", { name: /SilverBot/i }).first().click();
    await page.getByRole("button", { name: /Explain AI simply/i }).click();
    await page.getByRole("button", { name: /^Retry$/i }).waitFor({ timeout: 5000 });

    // Navigate to Scam Check, inspect Common Scams Guide & Paste QR payload
    await page.getByRole("button", { name: /Scam Check/i }).first().click();
    await page.getByRole("heading", { name: /How Common Scams Work/i }).waitFor();
    await page.getByRole("button", { name: /Paste QR \/ UPI/i }).click();
    await page
      .getByPlaceholder(/Paste QR link or upi:\/\/pay/i)
      .fill("upi://collect?pa=cashbackdesk@ybl&am=5000");
    await page.getByRole("button", { name: /Inspect QR/i }).click();

    await page.getByText(/High risk/i).first().waitFor({ timeout: 10_000 });

    // Verify JSON & TXT report downloads succeed
    const [jsonDownload] = await Promise.all([
      page.waitForEvent("download"),
      page.getByRole("button", { name: /\(JSON\)/i }).click(),
    ]);
    assert.ok(jsonDownload.suggestedFilename().endsWith(".json"));

    const [txtDownload] = await Promise.all([
      page.waitForEvent("download"),
      page.getByRole("button", { name: /\(TXT\)/i }).click(),
    ]);
    assert.ok(txtDownload.suggestedFilename().endsWith(".txt"));

    // Multi-page Remote Caregiver Sync Link flow + Multiple Trusted Family Members in Scam Checker
    await page.getByRole("button", { name: /Ask a Family Member/i }).click();
    const shareInput = page.getByLabel(/Remote caregiver sync link/i);
    await shareInput.waitFor({ timeout: 5000 });
    const shareUrl = await shareInput.inputValue();
    assert.ok(shareUrl.includes("?caregiver="), "Expected remote caregiver share URL");

    // Add first and second family members from Scam Checker
    await page.getByPlaceholder(/Family member's name/i).fill("Meena");
    await page.getByPlaceholder(/Relation/i).fill("Daughter");
    await page.getByPlaceholder(/Phone \/ WhatsApp number/i).fill("9876500011");
    await page.getByRole("button", { name: /Save Contact/i }).click();
    await page.getByRole("button", { name: /^Meena\b/i }).waitFor();

    await page.getByRole("button", { name: /Add Family Member/i }).click();
    await page.getByPlaceholder(/Family member's name/i).fill("Suresh");
    await page.getByPlaceholder(/Relation/i).fill("Son");
    await page.getByPlaceholder(/Phone \/ WhatsApp number/i).fill("9876500022");
    await page.getByRole("button", { name: /Save Contact/i }).click();
    await page.getByRole("button", { name: /^Suresh\b/i }).click();

    await page.getByRole("button", { name: /Save to Family Review/i }).click();
    await page.getByText(/Waiting for family review/i).first().waitFor();

    // Open remote caregiver link in a second browser tab
    const caregiverPage = await context.newPage();
    await caregiverPage.goto(shareUrl, { waitUntil: "networkidle" });
    await caregiverPage.getByRole("heading", { name: /Family Caregiver Safety Review/i }).waitFor();
    await caregiverPage
      .getByLabel(/Optional family note/i)
      .fill("Fake UPI collect QR - confirmed blocked");
    await caregiverPage.getByRole("button", { name: /^Block Now$/i }).click();
    await caregiverPage
      .getByText(/Your decision has been synced to the SilverClick Family Review Loop/i)
      .waitFor();
    await caregiverPage.close();

    // Back in senior's browser page: click Refresh Status and verify remote sync decision arrives
    await page.getByRole("button", { name: /Refresh Status/i }).click();
    await page.getByText(/Block & Report Immediately/i).first().waitFor({ timeout: 5000 });
    await page.getByText(/Fake UPI collect QR - confirmed blocked/i).first().waitFor();

    // Navigate to Emergency SOS and confirm synced alert + multiple family members + validation error on invalid input
    await page.getByRole("button", { name: /^Help!$/i }).first().click();
    await page.getByText(/1930 Cybercrime Call Script/i).waitFor();
    await page.getByText(/Immediate Digital Quick-Lock Actions/i).waitFor();
    await page.getByText("Meena").first().waitFor();
    await page.getByText("Suresh").first().waitFor();

    await page.getByRole("button", { name: /Add Family Member/i }).click();
    await page.getByLabel(/Family member's name/i).fill("Test Duplicate");
    await page.getByLabel(/Phone \/ WhatsApp number/i).fill("9876500011");
    await page.getByRole("button", { name: /Save Contact/i }).click();
    await page.getByRole("alert").waitFor();
    await page.getByRole("button", { name: /^Cancel$/i }).click();

    // Cross-view audit for broken images across Learn, Practice Phone, SilverBot, My dashboard, Account
    const primaryNav = page.getByRole("navigation", { name: "Primary navigation" });
    for (const navLabel of [/^Learn$/i, /Practice Phone/i, /SilverBot/i, /My dashboard/i]) {
      await primaryNav.getByRole("button", { name: navLabel }).click();
      await page.waitForTimeout(200);
      const brokenImgs = await page.evaluate(() =>
        Array.from(document.querySelectorAll("img"))
          .filter((img) => img.complete && img.naturalWidth === 0)
          .map((img) => img.src)
      );
      assert.deepEqual(brokenImgs, [], `Broken images found on tab ${navLabel}: ${brokenImgs.join(", ")}`);
    }
    await page.getByRole("button", { name: /^Account$/i }).first().click();
    await page.waitForTimeout(200);

    // Reset theme classes before responsive check
    await page.getByRole("button", { name: /High Contrast/i }).first().click();
    await page.getByRole("button", { name: /Dark Mode/i }).first().click();

    // 2. Mobile responsive overflow check (375x812)
    await page.setViewportSize({ width: 375, height: 812 });
    await page.getByRole("button", { name: /^Home$/i }).first().click();
    await page.waitForTimeout(250);
    const mobileOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth
    );
    assert.ok(mobileOverflow <= 2, `Unexpected mobile horizontal overflow: ${mobileOverflow}px`);

    assert.deepEqual(pageErrors, [], `Unexpected console/page errors: ${pageErrors.join("; ")}`);
    assert.deepEqual(unexpected5xx, [], `Unexpected 5xx responses: ${unexpected5xx.join("; ")}`);
    console.log("Playwright E2E tests passed: MultiFamily, Quiz(5), ScamChecker(QR/Guide/Reports), CaregiverRemoteSync, SOS, AllTabsAudit, Mobile(375px)");
    await context.close();
  } finally {
    await browser.close();
    server.closeAllConnections?.();
    await new Promise<void>((resolve) => server.close(() => resolve()));
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

main().catch((err) => {
  console.error("E2E test failed:", err);
  process.exit(1);
});
