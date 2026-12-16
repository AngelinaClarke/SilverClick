import test from "node:test";
import assert from "node:assert/strict";
import {
  detectHomographOrLookalike,
  evaluateUnifiedScamRisk,
  extractUrls,
  getThreatDbStatus,
  getVerifiedInstitutionDomains,
  inspectApkSignals,
  inspectPhoneNumbers,
  inspectQrPayload,
  inspectUrl,
  matchScamRules,
} from "../server/scamIntel.ts";
import {
  LESSONS,
  getLessonQuiz,
  getScamGuideTopics,
  type Lang,
} from "../src/data/i18n.ts";
import { resolveOcrLangCodes } from "../src/services/api.ts";
import {
  MAX_FAMILY_MEMBERS,
  addTrustedFamilyMember,
  buildEmergency1930Script,
  clearResolvedFamilyCheckIns,
  readFamilyCheckIns,
  readTrustedFamily,
  readTrustedFamilyList,
  recordFamilyCheckIn,
  removeTrustedFamilyMember,
  updateFamilyCheckInDecision,
  updateTrustedFamilyMember,
} from "../src/utils/familyContact.ts";

test("extractUrls extracts web URLs and skips image filenames", () => {
  const urls = extractUrls("Check photo.jpg or visit https://sbi-kyc.xyz/login?id=2.");
  assert.deepEqual(urls, ["https://sbi-kyc.xyz/login?id=2"]);
});

test("inspectUrl flags brand impersonation, HTTP, APK links, IP hosts, and punycode", () => {
  const brandPhish = inspectUrl("http://sbi-kyc-update.xyz/verify/kyc");
  assert.ok(brandPhish.score >= 50);
  assert.ok(brandPhish.reason_codes.includes("brand_mismatch"));
  assert.ok(brandPhish.reason_codes.includes("risky_tld"));
  assert.ok(brandPhish.reason_codes.includes("no_https"));

  const apkLink = inspectUrl("https://rewards-claim.top/customer-care.apk");
  assert.ok(apkLink.reason_codes.includes("remote_access"));
  assert.ok(apkLink.score >= 45);

  const ipUrl = inspectUrl("http://45.12.33.9/pay");
  assert.ok(ipUrl.reason_codes.includes("ip"));

  const puny = inspectUrl("https://xn--hdfc-8ta.com/login");
  assert.ok(puny.reason_codes.includes("punycode"));
});

test("detectHomographOrLookalike catches spoofed banking hosts while trusting verified domains", () => {
  const allowlist = getVerifiedInstitutionDomains();
  assert.ok(Array.isArray(allowlist.sbi) && allowlist.sbi.includes("onlinesbi.sbi"));

  const verified = detectHomographOrLookalike("retail.onlinesbi.sbi");
  assert.equal(verified.isLookalike, false);

  const lookalike = detectHomographOrLookalike("onlinesbl.com");
  assert.equal(lookalike.isLookalike, true);
  assert.ok(lookalike.impersonatedBrand);

  const mixedScript = detectHomographOrLookalike("sbі-secure.com");
  assert.equal(mixedScript.isHomograph, true);
});

test("matchScamRules detects scam patterns across English, Hindi, Kannada, and Tamil without false positives on normal chat", () => {
  const enScam = matchScamRules("URGENT: Your bank KYC is suspended. Share your OTP immediately or install AnyDesk.");
  const codes = enScam.map((h) => h.code);
  assert.ok(codes.includes("urgent"));
  assert.ok(codes.includes("private"));
  assert.ok(codes.includes("remote_access"));

  const hiScam = matchScamRules("तुरंत अपना ओटीपी बताएं वरना खाता ब्लॉक हो जाएगा");
  assert.ok(hiScam.some((h) => h.code === "urgent"));
  assert.ok(hiScam.some((h) => h.code === "private"));

  const knScam = matchScamRules("ಈಗಲೇ ಹಣ ಪಡೆಯಲು ಪಿನ್ ನಮೂದಿಸಿ ಇಲ್ಲದಿದ್ದರೆ ಖಾತೆ ಬಂದ್ ಆಗುತ್ತದೆ");
  assert.ok(knScam.some((h) => h.code === "urgent"));
  assert.ok(knScam.some((h) => h.code === "upi"));

  const taScam = matchScamRules("உடனே ஓடிபி சொல்லுங்கள் இல்லையென்றால் வங்கி கணக்கு முடக்கப்படும்");
  assert.ok(taScam.some((h) => h.code === "urgent"));
  assert.ok(taScam.some((h) => h.code === "private"));

  const safeMsg = matchScamRules("Hi Amma, please come home for dinner at 8 pm today.");
  assert.equal(safeMsg.length, 0);
});

test("inspectPhoneNumbers detects customer-care impersonation numbers, source/date metadata, and masks digits", () => {
  const signals = inspectPhoneNumbers("Bank KYC customer care: call 9876543210 immediately for refund.");
  assert.equal(signals.length, 1);
  assert.equal(signals[0].masked, "******3210");
  assert.ok(signals[0].source);

  const intlScam = inspectPhoneNumbers("Police digital arrest call +923001234567 urgently.");
  assert.equal(intlScam.length, 1);
  assert.ok(intlScam[0].reportedDate);
  assert.ok(intlScam[0].score >= 50);
});

test("inspectApkSignals identifies missing certificates, dangerous permissions, and never auto-installs", () => {
  const report = inspectApkSignals({
    text: "Install customer-support.apk to complete KYC",
    urls: [],
    apkMeta: {
      fileName: "sbi-kyc-support.apk",
      packageName: "com.sbi.kyc.update",
      permissions: ["RECEIVE_SMS", "BIND_ACCESSIBILITY_SERVICE"],
      hasSigningCert: false,
      sizeBytes: 4200000,
    },
  });
  assert.equal(report.detected, true);
  assert.equal(report.neverAutoInstalled, true);
  assert.equal(report.signingStatus, "missing");
  assert.ok(report.riskyPermissions.includes("RECEIVE_SMS"));
  assert.ok(report.riskyPermissions.includes("BIND_ACCESSIBILITY_SERVICE"));
  assert.ok(report.score >= 70);
});

test("inspectQrPayload flags UPI collect traps and malicious APK QR links with mandatory warning", () => {
  const upiQr = inspectQrPayload("upi://collect?pa=refund@ybl&pn=PrizeDesk&am=5000", "");
  assert.equal(upiQr.detected, true);
  assert.equal(upiQr.payloadType, "upi");
  assert.equal(upiQr.isCollectRequest, true);
  assert.equal(upiQr.requiresWarningBeforeOpen, true);
  assert.ok(upiQr.score >= 70);

  const apkQr = inspectQrPayload("http://rewards-claim.top/bonus.apk", "");
  assert.equal(apkQr.detected, true);
  assert.equal(apkQr.requiresWarningBeforeOpen, true);
  assert.ok(apkQr.score >= 80);
});

test("evaluateUnifiedScamRisk combines multimodal evidence, confidence score, and actions", () => {
  const urlRes = inspectUrl("http://sbi-kyc-update.xyz/kyc.apk");
  const apkReport = inspectApkSignals({
    text: "Download sbi-kyc.apk urgently",
    urls: [urlRes],
  });
  const qrReport = inspectQrPayload("", "");
  const unified = evaluateUnifiedScamRisk({
    ruleHits: matchScamRules("URGENT: Bank KYC suspended! Share OTP immediately."),
    urlResults: [urlRes],
    phoneSignals: inspectPhoneNumbers("Call +923001234567 customer care"),
    apkReport,
    qrReport,
    aiScore: 85,
    aiCategoryCode: "impersonation",
    aiDetectedCodes: ["urgent", "private"],
    aiSignals: ["Bank KYC urgency"],
    visualClues: [],
    webGroundingUsed: false,
    lang: "en",
  });

  assert.ok(["high", "critical"].includes(unified.risk_level));
  assert.ok(unified.risk_score >= 80);
  assert.ok(unified.confidence_score >= 60);
  assert.ok(unified.evidence.length >= 2);
  assert.ok(unified.recommended_actions.length >= 2);
});

test("getThreatDbStatus exposes providers list, refresh interval, and next refresh timestamp", () => {
  const status = getThreatDbStatus();
  assert.ok(Array.isArray(status.providers) && status.providers.length >= 1);
  assert.ok(status.nextScheduledRefresh);
  assert.ok(status.refreshIntervalMinutes > 0);
});

test("inspectPhoneNumbers handles standalone numbers, verified helplines, 140 telemarketers, and regional languages", () => {
  const standalone = inspectPhoneNumbers("9876543210");
  assert.equal(standalone.length, 1);
  assert.equal(standalone[0].masked, "******3210");
  assert.ok(standalone[0].score >= 35);

  const official = inspectPhoneNumbers("1930");
  assert.equal(official.length, 1);
  assert.equal(official[0].riskType, "verified_official_helpline");
  assert.ok(official[0].score <= 10);

  const tele = inspectPhoneNumbers("1409123456");
  assert.equal(tele.length, 1);
  assert.equal(tele[0].riskType, "telemarketing_or_spoof");

  const knPhone = inspectPhoneNumbers("ಬ್ಯಾಂಕ್ ಸಹಾಯವಾಣಿ ಸಂಖ್ಯೆ 9876543210 ಕರೆ ಮಾಡಿ");
  assert.equal(knPhone.length, 1);

  const phoneRisk = evaluateUnifiedScamRisk({
    ruleHits: [],
    urlResults: [],
    phoneSignals: standalone,
    apkReport: { detected: false, score: 0, riskyPermissions: [], signingStatus: "not_applicable", reasons: [], neverAutoInstalled: true },
    qrReport: { detected: false, payloadType: "none", rawPreview: "", score: 0, warnings: [], requiresWarningBeforeOpen: false },
    aiScore: standalone[0].score,
    aiCategoryCode: "phone",
    aiDetectedCodes: [],
    aiSignals: [standalone[0].reason],
    visualClues: [],
    webGroundingUsed: false,
    lang: "en",
  });
  assert.equal(phoneRisk.category_code, "phone");
  assert.ok(phoneRisk.risk_score >= 35);
});

test("inspectApkSignals flags invalid ZIP APKs and inspectQrPayload marks unsafe URI schemes", () => {
  const badZip = inspectApkSignals({
    text: "",
    urls: [],
    apkMeta: {
      fileName: "fake-update.apk",
      hasSigningCert: false,
      isValidZip: false,
      sizeBytes: 1024,
    },
  });
  assert.equal(badZip.detected, true);
  assert.ok(badZip.score >= 60);
  assert.ok(badZip.reasons.some((r) => /ZIP|APK/i.test(r)));

  const unsafeQr = inspectQrPayload("javascript:alert(document.cookie)", "");
  assert.equal(unsafeQr.detected, true);
  assert.equal(unsafeQr.payloadType, "unsafe");
  assert.equal(unsafeQr.requiresWarningBeforeOpen, true);
  assert.ok(unsafeQr.score >= 85);
});

test("all lessons provide 5 quiz questions and scam guides cover 6 detailed topics across en/kn/ta/hi", () => {
  const langs: Lang[] = ["en", "kn", "ta", "hi"];
  assert.equal(LESSONS.length, 5);
  for (const lang of langs) {
    for (const lesson of LESSONS) {
      const quiz = getLessonQuiz(lesson, lang);
      assert.equal(quiz.length, 5, `${lesson.id} in ${lang} should have 5 quiz questions`);
      for (const item of quiz) {
        assert.ok(item.q.trim().length > 0);
        assert.ok(item.o.length >= 2);
        assert.ok(item.a >= 0 && item.a < item.o.length);
      }
    }
    const guides = getScamGuideTopics(lang);
    assert.equal(guides.length, 6, `Scam guide for ${lang} should have 6 topics`);
    for (const topic of guides) {
      assert.ok(topic.title.trim().length > 0);
      assert.ok(topic.description.trim().length >= 80);
      assert.ok(topic.redFlags.length >= 2);
      assert.ok(topic.howToStaySafe.length >= 2);
      assert.ok(topic.samplePrompt.trim().length > 0);
    }
  }
});

test("resolveOcrLangCodes maps regional languages and buildEmergency1930Script supports all 4 languages", () => {
  assert.equal(resolveOcrLangCodes("en"), "eng");
  assert.equal(resolveOcrLangCodes("kn"), "eng+kan");
  assert.equal(resolveOcrLangCodes("ta"), "eng+tam");
  assert.equal(resolveOcrLangCodes("hi"), "eng+hin");

  const langs: Lang[] = ["en", "kn", "ta", "hi"];
  for (const l of langs) {
    const script = buildEmergency1930Script(l, "Test UPI scam ₹5,000");
    assert.ok(script.length >= 120);
    assert.ok(script.includes("UTR"));
    assert.ok(script.includes("Acknowledgement Number"));
    assert.ok(script.includes("Test UPI scam"));
  }
});

test("family caregiver check-in loop records pending alerts and transitions to safe or block", () => {
  const mem = new Map<string, string>();
  const origLs = (globalThis as { localStorage?: Storage }).localStorage;
  (globalThis as { localStorage: Storage }).localStorage = {
    get length() {
      return mem.size;
    },
    clear() {
      mem.clear();
    },
    getItem(k: string) {
      return mem.has(k) ? mem.get(k)! : null;
    },
    key(idx: number) {
      return Array.from(mem.keys())[idx] ?? null;
    },
    removeItem(k: string) {
      mem.delete(k);
    },
    setItem(k: string, v: string) {
      mem.set(k, v);
    },
  };

  try {
    const fakeResult = {
      risk_level: "high" as const,
      risk_score: 82,
      category_code: "impersonation" as const,
      codes: ["urgent"],
      ai_summary: "Fake KYC link",
      urls: [],
    };
    const logged = recordFamilyCheckIn({
      result: fakeResult,
      snippet: "Update SBI KYC at http://sbi-kyc.xyz",
      lang: "en",
      familyName: "Asha",
      channel: "whatsapp",
    });
    assert.equal(logged.length, 1);
    assert.equal(logged[0].decision, "pending");

    const blocked = updateFamilyCheckInDecision(logged[0].id, "block", "Called bank, do not tap");
    assert.equal(blocked[0].decision, "block");
    assert.equal(blocked[0].caregiverNote, "Called bank, do not tap");

    const afterClear = clearResolvedFamilyCheckIns();
    assert.equal(afterClear.length, 0);
    assert.equal(readFamilyCheckIns().length, 0);
  } finally {
    if (origLs) {
      (globalThis as { localStorage: Storage }).localStorage = origLs;
    } else {
      delete (globalThis as { localStorage?: Storage }).localStorage;
    }
  }
});

test("multiple trusted family members support add, edit, remove, duplicate rejection, limit cap, and legacy migration", () => {
  const mem = new Map<string, string>();
  const origLs = (globalThis as { localStorage?: Storage }).localStorage;
  (globalThis as { localStorage: Storage }).localStorage = {
    get length() {
      return mem.size;
    },
    clear() {
      mem.clear();
    },
    getItem(k: string) {
      return mem.has(k) ? mem.get(k)! : null;
    },
    key(idx: number) {
      return Array.from(mem.keys())[idx] ?? null;
    },
    removeItem(k: string) {
      mem.delete(k);
    },
    setItem(k: string, v: string) {
      mem.set(k, v);
    },
  };

  try {
    // 1. Auto-migrate legacy single contact
    mem.set("sc_trusted_family", JSON.stringify({ name: "Asha", phone: "+91 9876543210" }));
    const migrated = readTrustedFamilyList();
    assert.equal(migrated.length, 1);
    assert.equal(migrated[0].name, "Asha");

    // 2. Reject invalid & duplicate phone numbers
    const invalid = addTrustedFamilyMember({ name: "Ravi", phone: "123" });
    assert.equal(invalid.ok, false);
    if (!invalid.ok) assert.equal(invalid.error, "invalid_phone");

    const dup = addTrustedFamilyMember({ name: "Asha Alt", phone: "9876543210" });
    assert.equal(dup.ok, false);
    if (!dup.ok) assert.equal(dup.error, "duplicate_phone");

    // 3. Add multiple members with relations up to MAX_FAMILY_MEMBERS
    const added2 = addTrustedFamilyMember({ name: "Rohan", phone: "9811122233", relation: "Son" });
    assert.equal(added2.ok, true);
    if (added2.ok) {
      assert.equal(added2.list.length, 2);
      assert.equal(added2.contact.relation, "Son");
    }

    for (let i = 3; i <= MAX_FAMILY_MEMBERS; i++) {
      const res = addTrustedFamilyMember({ name: `Member ${i}`, phone: `980000000${i}` });
      assert.equal(res.ok, true);
    }
    assert.equal(readTrustedFamilyList().length, MAX_FAMILY_MEMBERS);

    const overCap = addTrustedFamilyMember({ name: "Extra", phone: "9899999999" });
    assert.equal(overCap.ok, false);
    if (!overCap.ok) assert.equal(overCap.error, "limit_reached");

    // 4. Edit & remove a member while keeping primary readTrustedFamily() in sync
    const first = readTrustedFamilyList()[0];
    const edited = updateTrustedFamilyMember(first.id!, {
      name: "Asha Devi",
      phone: "+91 9876543210",
      relation: "Daughter",
    });
    assert.equal(edited.ok, true);
    assert.equal(readTrustedFamily()?.name, "Asha Devi");

    const secondId = readTrustedFamilyList()[1].id!;
    const afterRemove = removeTrustedFamilyMember(secondId);
    assert.equal(afterRemove.length, MAX_FAMILY_MEMBERS - 1);
  } finally {
    if (origLs) {
      (globalThis as { localStorage: Storage }).localStorage = origLs;
    } else {
      delete (globalThis as { localStorage?: Storage }).localStorage;
    }
  }
});
