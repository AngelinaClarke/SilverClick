import React, { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import jsQR from "jsqr";
import {
  ShieldAlert,
  ShieldCheck,
  Search,
  ClipboardPaste,
  X,
  Volume2,
  Flag,
  AlertTriangle,
  HelpCircle,
  Link2,
  Globe,
  ExternalLink,
  CheckCircle2,
  ImagePlus,
  Users,
  MessageSquare,
  PhoneCall,
  Share2,
  Copy,
  Check,
  FileText,
  Cpu,
  ChevronDown,
  QrCode,
  Camera,
  FileWarning,
  RefreshCw,
  Download,
  Lock,
  BookOpen,
  Clock,
} from "lucide-react";
import {
  REASON_CODES,
  SCAM_CATEGORIES,
  SCAM_COPY,
  getScamGuideTopics,
  t,
  type Lang,
} from "../data/i18n";
import {
  createRemoteCaregiverLink,
  fetchAiProviders,
  fetchRemoteCaregiverStatuses,
  fetchThreatDbStatus,
  readCachedConsent,
  readLatestScanSnapshot,
  refreshThreatDb,
  saveConsent,
  scanScamMessage,
  submitFeedback,
  triggerFileDownload,
  writeLatestScanSnapshot,
  type AiProviderPreference,
  type AiProvidersSnapshot,
  type ApkMetadataInput,
  type ScamResult,
  type ThreatDbStatus,
} from "../services/api";
import { Speech } from "../services/speech";
import { ScamAlertsSection } from "./ScamAlertsSection";
import { ErrorBanner } from "./ui";
import { WhatsAppLogo } from "./WhatsAppLogo";
import { inspectApkFileLocally } from "../utils/apkInspect";
import {
  prewarmOfflineRegionalPack,
  readOfflinePackStatus,
  type OfflinePackStatus,
} from "../utils/offlineCache";
import {
  Plus,
  Trash2,
  Pencil,
} from "lucide-react";
import {
  MAX_FAMILY_MEMBERS,
  addTrustedFamilyMember,
  applyRemoteCaregiverStatuses,
  buildScamShareText,
  buildSmsShareUrl,
  buildWhatsAppShareUrl,
  clearResolvedFamilyCheckIns,
  readFamilyCheckIns,
  readTrustedFamilyList,
  recordFamilyCheckIn,
  removeTrustedFamilyMember,
  updateFamilyCheckInDecision,
  updateTrustedFamilyMember,
  type FamilyAlertCheckIn,
  type FamilyValidationError,
  type TrustedFamilyContact,
} from "../utils/familyContact";

const SCAM_BANNER = "/src/assets/images/scam_shield_banner_1796829616067.jpg";

interface ScamCheckerViewProps {
  lang: Lang;
}

interface SelectedPhoto {
  name: string;
  previewUrl: string;
  base64: string;
  mimeType: string;
}

async function compressImageFile(file: File): Promise<SelectedPhoto> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("Could not read photo file."));
    reader.readAsDataURL(file);
  });

  return await new Promise<SelectedPhoto>((resolve) => {
    const img = new Image();
    img.onload = () => {
      const maxDim = 1400;
      const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
      const w = Math.max(1, Math.round(img.width * scale));
      const h = Math.max(1, Math.round(img.height * scale));
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        const [, b64 = ""] = dataUrl.split(",");
        resolve({
          name: file.name || "screenshot.jpg",
          previewUrl: dataUrl,
          base64: b64,
          mimeType: file.type || "image/jpeg",
        });
        return;
      }
      ctx.drawImage(img, 0, 0, w, h);
      const outMime = file.type === "image/png" ? "image/png" : "image/jpeg";
      const outUrl = canvas.toDataURL(outMime, 0.86);
      const [, b64 = ""] = outUrl.split(",");
      resolve({
        name: file.name || "screenshot.jpg",
        previewUrl: outUrl,
        base64: b64,
        mimeType: outMime,
      });
    };
    img.onerror = () => {
      const [, b64 = ""] = dataUrl.split(",");
      resolve({
        name: file.name || "screenshot.jpg",
        previewUrl: dataUrl,
        base64: b64,
        mimeType: file.type || "image/jpeg",
      });
    };
    img.src = dataUrl;
  });
}

function decodeQrFromCanvasSource(
  source: CanvasImageSource,
  srcWidth: number,
  srcHeight: number,
  maxSide = 1024
): string {
  if (!srcWidth || !srcHeight) return "";
  try {
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return "";

    const passes = [
      { scale: Math.min(1, maxSide / Math.max(srcWidth, srcHeight)), pad: 24, contrast: false },
      { scale: Math.min(2, maxSide / Math.max(srcWidth, srcHeight)), pad: 32, contrast: true },
    ];

    for (const pass of passes) {
      const w = Math.max(1, Math.round(srcWidth * pass.scale));
      const h = Math.max(1, Math.round(srcHeight * pass.scale));
      canvas.width = w + pass.pad * 2;
      canvas.height = h + pass.pad * 2;
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(source, pass.pad, pass.pad, w, h);

      const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      if (pass.contrast) {
        const d = imgData.data;
        for (let i = 0; i < d.length; i += 4) {
          const lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
          const v = lum < 135 ? 0 : 255;
          d[i] = v;
          d[i + 1] = v;
          d[i + 2] = v;
        }
      }
      const hit = jsQR(imgData.data, canvas.width, canvas.height, {
        inversionAttempts: "attemptBoth",
      });
      if (hit?.data) return hit.data.trim();
    }
    return "";
  } catch {
    return "";
  }
}

async function tryDecodeQrFromImage(file: File): Promise<string> {
  // 1. Fast native BarcodeDetector when browser supports it
  try {
    const win = window as unknown as {
      BarcodeDetector?: new (opts: { formats: string[] }) => {
        detect: (source: ImageBitmapSource) => Promise<Array<{ rawValue?: string }>>;
      };
    };
    if (win.BarcodeDetector && typeof createImageBitmap === "function") {
      const detector = new win.BarcodeDetector({ formats: ["qr_code"] });
      const bitmap = await createImageBitmap(file);
      const hits = await detector.detect(bitmap);
      const raw = hits?.[0]?.rawValue?.trim() || "";
      bitmap.close?.();
      if (raw) return raw;
    }
  } catch {
    // fall through to universal jsQR canvas decoder
  }

  // 2. Universal Canvas + jsQR fallback (works across Firefox, Safari, headless Chromium)
  try {
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ""));
      reader.onerror = () => reject(new Error("read failed"));
      reader.readAsDataURL(file);
    });
    return await new Promise<string>((resolve) => {
      const img = new Image();
      img.onload = () => {
        resolve(decodeQrFromCanvasSource(img, img.naturalWidth || img.width, img.naturalHeight || img.height));
      };
      img.onerror = () => resolve("");
      img.src = dataUrl;
    });
  } catch {
    return "";
  }
}

export const ScamCheckerView: React.FC<ScamCheckerViewProps> = ({ lang }) => {
  const copy = SCAM_COPY[lang] || SCAM_COPY.en;
  const initialSnapshot = readLatestScanSnapshot();
  const [message, setMessage] = useState("");
  const [photo, setPhoto] = useState<SelectedPhoto | null>(null);
  const [qrPayload, setQrPayload] = useState("");
  const [qrTextInputOpen, setQrTextInputOpen] = useState(false);
  const [qrTextDraft, setQrTextDraft] = useState("");
  const [qrConfirmedOpen, setQrConfirmedOpen] = useState(false);
  const [apkMeta, setApkMeta] = useState<ApkMetadataInput | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const qrFileInputRef = useRef<HTMLInputElement | null>(null);
  const apkFileInputRef = useRef<HTMLInputElement | null>(null);

  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraError, setCameraError] = useState("");
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const cameraTimerRef = useRef<number | null>(null);

  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState<ScamResult | null>(() => initialSnapshot?.result || null);
  const [latestInputPreview, setLatestInputPreview] = useState<string>(
    () => initialSnapshot?.input_preview || ""
  );
  const [latestScannedAt, setLatestScannedAt] = useState<string>(
    () => initialSnapshot?.scanned_at_iso || ""
  );
  const [downloadedNotice, setDownloadedNotice] = useState<"" | "json" | "txt">("");
  const [errorMsg, setErrorMsg] = useState("");
  const [bannerFailed, setBannerFailed] = useState(false);

  const [reportOpen, setReportOpen] = useState(false);
  const [reportText, setReportText] = useState("");
  const [reportStatus, setReportStatus] = useState("");

  const [familyOpen, setFamilyOpen] = useState(false);
  const [familyList, setFamilyList] = useState<TrustedFamilyContact[]>(() => readTrustedFamilyList());
  const [selectedFamilyId, setSelectedFamilyId] = useState<string>(
    () => readTrustedFamilyList()[0]?.id || ""
  );
  const [famFormOpen, setFamFormOpen] = useState<boolean>(
    () => readTrustedFamilyList().length === 0
  );
  const [famEditingId, setFamEditingId] = useState<string | null>(null);
  const [famName, setFamName] = useState("");
  const [famRelation, setFamRelation] = useState("");
  const [famPhone, setFamPhone] = useState("");
  const [famError, setFamError] = useState("");
  const [famSaved, setFamSaved] = useState(false);
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [checkIns, setCheckIns] = useState<FamilyAlertCheckIn[]>(() => readFamilyCheckIns());
  const [caregiverNotes, setCaregiverNotes] = useState<Record<string, string>>({});
  const [remoteSyncLink, setRemoteSyncLink] = useState<{
    reviewId: string;
    shareUrl: string;
    resultKey: string;
  } | null>(null);
  const [creatingShareLink, setCreatingShareLink] = useState(false);
  const [copiedRemoteUrl, setCopiedRemoteUrl] = useState(false);
  const [syncingCheckIns, setSyncingCheckIns] = useState(false);
  const [offlinePack, setOfflinePack] = useState<OfflinePackStatus>(() => readOfflinePackStatus());
  const [cachingOcr, setCachingOcr] = useState(false);

  const [ocrLang, setOcrLang] = useState<Lang>(lang);
  const [provider, setProvider] = useState<AiProviderPreference>("auto");
  const [providersInfo, setProvidersInfo] = useState<AiProvidersSnapshot | null>(null);
  const [threatDb, setThreatDb] = useState<ThreatDbStatus | null>(null);
  const [refreshingDb, setRefreshingDb] = useState(false);
  const [remoteLookupOptIn, setRemoteLookupOptIn] = useState<boolean>(
    () => readCachedConsent().remoteLookupOptIn
  );
  const [showAlerts, setShowAlerts] = useState(false);

  useEffect(() => {
    setOcrLang(lang);
  }, [lang]);

  useEffect(() => {
    Speech.setPage(copy.prompt);
  }, [lang, copy.prompt]);

  const handleRefreshCheckIns = async (currentList?: FamilyAlertCheckIn[]) => {
    const list = currentList || readFamilyCheckIns();
    const ids = list.map((c) => c.reviewId).filter((id): id is string => Boolean(id));
    if (!ids.length) return;
    setSyncingCheckIns(true);
    try {
      const statuses = await fetchRemoteCaregiverStatuses(ids);
      if (statuses.length) {
        setCheckIns(applyRemoteCaregiverStatuses(statuses));
      }
    } finally {
      setSyncingCheckIns(false);
    }
  };

  useEffect(() => {
    fetchAiProviders().then((p) => {
      if (p) setProvidersInfo(p);
    });
    fetchThreatDbStatus().then((d) => {
      if (d?.threat_db) setThreatDb(d.threat_db);
    });
    void handleRefreshCheckIns(checkIns);
  }, []);

  const stopCamera = () => {
    if (cameraTimerRef.current !== null) {
      window.clearInterval(cameraTimerRef.current);
      cameraTimerRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((tr) => tr.stop());
      streamRef.current = null;
    }
    setCameraOpen(false);
  };

  useEffect(() => {
    return () => {
      if (cameraTimerRef.current !== null) {
        window.clearInterval(cameraTimerRef.current);
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((tr) => tr.stop());
      }
    };
  }, []);

  const decodeCurrentVideoFrame = async (captureScreenshotFallback = false) => {
    const video = videoRef.current;
    if (!video || video.readyState < 2) return;
    const vw = video.videoWidth || 640;
    const vh = video.videoHeight || 480;

    // Try native BarcodeDetector first if available
    const win = window as unknown as {
      BarcodeDetector?: new (opts: { formats: string[] }) => {
        detect: (source: ImageBitmapSource) => Promise<Array<{ rawValue?: string }>>;
      };
    };
    if (win.BarcodeDetector) {
      try {
        const detector = new win.BarcodeDetector({ formats: ["qr_code"] });
        const hits = await detector.detect(video);
        const val = hits?.[0]?.rawValue?.trim() || "";
        if (val) {
          setQrPayload(val);
          setQrConfirmedOpen(false);
          stopCamera();
          void runScanWithOverrides(message, photo, val, apkMeta);
          return;
        }
      } catch {
        // fallback to jsQR below
      }
    }

    const decoded = decodeQrFromCanvasSource(video, vw, vh, 900);
    if (decoded) {
      setQrPayload(decoded);
      setQrConfirmedOpen(false);
      stopCamera();
      void runScanWithOverrides(message, photo, decoded, apkMeta);
      return;
    }

    if (captureScreenshotFallback) {
      const capCanvas = document.createElement("canvas");
      capCanvas.width = vw;
      capCanvas.height = vh;
      const ctx = capCanvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(video, 0, 0, vw, vh);
        const outUrl = capCanvas.toDataURL("image/jpeg", 0.88);
        const [, b64 = ""] = outUrl.split(",");
        const captured: SelectedPhoto = {
          name: `camera-qr-${Date.now()}.jpg`,
          previewUrl: outUrl,
          base64: b64,
          mimeType: "image/jpeg",
        };
        setPhoto(captured);
        stopCamera();
        void runScanWithOverrides(message, captured, "", apkMeta);
      }
    }
  };

  const handleOpenCameraQr = async () => {
    setCameraError("");
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setCameraError("Camera access unavailable here. Select a QR image or paste a QR link below.");
      qrFileInputRef.current?.click();
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      });
      streamRef.current = stream;
      setCameraOpen(true);
      window.setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      }, 60);

      if (cameraTimerRef.current !== null) {
        window.clearInterval(cameraTimerRef.current);
      }
      cameraTimerRef.current = window.setInterval(() => {
        if (!streamRef.current || !videoRef.current) {
          if (cameraTimerRef.current !== null) {
            window.clearInterval(cameraTimerRef.current);
            cameraTimerRef.current = null;
          }
          return;
        }
        void decodeCurrentVideoFrame(false);
      }, 500);
    } catch {
      setCameraError(t("micDenied", lang));
    }
  };

  const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg("");
    try {
      const [processed, detectedQr] = await Promise.all([
        compressImageFile(file),
        tryDecodeQrFromImage(file),
      ]);
      setPhoto(processed);
      if (detectedQr) {
        setQrPayload(detectedQr);
        setQrConfirmedOpen(false);
      }
      setResult(null);
    } catch {
      setErrorMsg("Could not read the selected photo.");
    } finally {
      e.target.value = "";
    }
  };

  const handleQrImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg("");
    try {
      const [processed, decoded] = await Promise.all([
        compressImageFile(file),
        tryDecodeQrFromImage(file),
      ]);
      setPhoto(processed);
      setQrConfirmedOpen(false);
      if (decoded) {
        setQrPayload(decoded);
        void runScanWithOverrides(message, processed, decoded, apkMeta);
      } else {
        // Fall back seamlessly to server-side screenshot OCR + QR extraction
        void runScanWithOverrides(message, processed, "", apkMeta);
      }
    } catch {
      setErrorMsg("Could not read QR image.");
    } finally {
      e.target.value = "";
    }
  };

  const handleApkChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg("");
    try {
      const meta = await inspectApkFileLocally(file);
      setApkMeta(meta);
      setResult(null);
      void runScanWithOverrides(message, photo, qrPayload, meta);
    } catch {
      setErrorMsg("Could not inspect APK metadata.");
    } finally {
      e.target.value = "";
    }
  };

  const runScanWithOverrides = async (
    msgText: string,
    pic: SelectedPhoto | null,
    qr: string,
    apk: ApkMetadataInput | null
  ) => {
    const trimmed = msgText.trim();
    if (!trimmed && !pic && !qr && !apk) return;
    setScanning(true);
    setErrorMsg("");
    setResult(null);
    setReportOpen(false);
    setFamilyOpen(false);
    setQrConfirmedOpen(false);

    try {
      const [data] = await Promise.all([
        scanScamMessage(
          trimmed,
          lang,
          pic ? { base64: pic.base64, mimeType: pic.mimeType } : null,
          provider,
          {
            qrPayload: qr || undefined,
            apkMeta: apk || undefined,
            ocrLang,
          }
        ),
        new Promise((res) => setTimeout(res, 380)),
      ]);
      setResult(data);
      setRemoteSyncLink(null);
      setLatestInputPreview(trimmed || data.extracted_text || qr || apk?.fileName || "");
      setLatestScannedAt(new Date().toISOString());
      if (data.threat_db) setThreatDb(data.threat_db);

      const reasons = extractReasons(data, lang);
      const levelLabel = copy[data.risk_level] || copy.unknown;
      const tip =
        data.safe_next_step ||
        (data.risk_level === "unknown"
          ? copy.unknownNote
          : ["medium", "high", "critical"].includes(data.risk_level)
          ? copy.tips
          : copy.ok);
      const summary = data.ai_summary ? `${data.ai_summary}. ` : "";
      const signals = data.ai_signals?.length
        ? data.ai_signals.join(". ")
        : reasons.join(". ");
      Speech.setPage(`${levelLabel}. ${summary}${signals}. ${tip}`);
    } catch (err) {
      const msg =
        err instanceof Error && err.message && err.message !== "Scan failed"
          ? err.message
          : copy.offline;
      setErrorMsg(msg);
    } finally {
      setScanning(false);
    }
  };

  const handleScan = () => runScanWithOverrides(message, photo, qrPayload, apkMeta);

  const handleEnableRemoteLookup = async () => {
    const prev = readCachedConsent();
    const updated = await saveConsent({ ...prev, remoteLookupOptIn: true });
    setRemoteLookupOptIn(updated.remoteLookupOptIn);
    if (message.trim() || photo || qrPayload || apkMeta) {
      void runScanWithOverrides(message, photo, qrPayload, apkMeta);
    }
  };

  const handleRefreshThreatFeed = async () => {
    setRefreshingDb(true);
    try {
      const updated = await refreshThreatDb();
      if (updated) setThreatDb(updated);
    } finally {
      setRefreshingDb(false);
    }
  };

  const handleDownloadScanReport = (format: "json" | "txt" = "json") => {
    const activeResult = result || readLatestScanSnapshot()?.result;
    if (!activeResult) return;
    const stamp = new Date().toISOString().replace(/[:.]/g, "-");
    const preview =
      message.trim() ||
      activeResult.extracted_text ||
      qrPayload ||
      apkMeta?.fileName ||
      latestInputPreview;

    if (format === "txt") {
      const lines = [
        "SilverClick — Detailed Scam Risk Report",
        `Generated: ${new Date().toISOString()}`,
        `Risk Level: ${String(activeResult.risk_level || "unknown").toUpperCase()} (${Math.round(
          Number(activeResult.risk_score || 0)
        )}/100)`,
        `Category: ${activeResult.category_code || "none"}`,
        `Confidence: ${activeResult.confidence || "medium"} (${activeResult.confidence_score ?? 0}%)`,
        `Engine: ${activeResult.engine || "SilverClick"}`,
        preview ? `Input Preview: ${preview}` : "",
        activeResult.extracted_text ? `Extracted Screenshot Text:\n${activeResult.extracted_text}` : "",
        activeResult.ai_summary ? `Summary: ${activeResult.ai_summary}` : "",
        ...(activeResult.evidence?.length
          ? [
              "Evidence:",
              ...activeResult.evidence.map((e) => ` - [${e.severity.toUpperCase()}] ${e.factor} (${e.source}): ${e.detail}`),
            ]
          : []),
        ...(activeResult.phone_signals?.length
          ? [
              "Phone Number Intelligence:",
              ...activeResult.phone_signals.map(
                (p) => ` - ${p.masked}: ${p.reason}${p.source ? ` [${p.source}]` : ""}`
              ),
            ]
          : []),
        ...(activeResult.apk_analysis?.detected
          ? [
              `APK Analysis: ${activeResult.apk_analysis.fileName || "APK"} | Signing: ${
                activeResult.apk_analysis.signingStatus
              } | Risky Permissions: ${activeResult.apk_analysis.riskyPermissions.join(", ") || "None"}`,
            ]
          : []),
        ...(activeResult.qr_analysis?.detected
          ? [`QR Payload (${activeResult.qr_analysis.payloadType}): ${activeResult.qr_analysis.rawPreview}`]
          : []),
        ...(activeResult.recommended_actions?.length
          ? ["Recommended Actions:", ...activeResult.recommended_actions.map((a) => ` - ${a}`)]
          : []),
      ].filter(Boolean);

      if (triggerFileDownload(`silverclick-scan-report-${stamp}.txt`, lines.join("\n"), "text/plain;charset=utf-8")) {
        setDownloadedNotice("txt");
        window.setTimeout(() => setDownloadedNotice(""), 2400);
      }
      return;
    }

    const structuredReport = {
      report_version: 2,
      generated_at: new Date().toISOString(),
      scanned_at: latestScannedAt || activeResult.checked_at || new Date().toISOString(),
      app: "SilverClick",
      input_preview: preview.slice(0, 400),
      risk_level: activeResult.risk_level,
      risk_score: activeResult.risk_score,
      confidence: activeResult.confidence,
      confidence_score: activeResult.confidence_score,
      category_code: activeResult.category_code,
      engine: activeResult.engine,
      risk_breakdown: activeResult.risk_breakdown,
      evidence: activeResult.evidence || [],
      urls: activeResult.urls || [],
      phone_signals: activeResult.phone_signals || [],
      qr_analysis: activeResult.qr_analysis || null,
      apk_analysis: activeResult.apk_analysis || null,
      extracted_text: activeResult.extracted_text || null,
      ai_summary: activeResult.ai_summary || null,
      ai_signals: activeResult.ai_signals || [],
      recommended_actions: activeResult.recommended_actions || [],
      safe_next_step: activeResult.safe_next_step || null,
      live_feeds_checked: activeResult.live_feeds_checked || [],
    };
    if (
      triggerFileDownload(
        `silverclick-scan-report-${stamp}.json`,
        JSON.stringify(structuredReport, null, 2),
        "application/json;charset=utf-8"
      )
    ) {
      setDownloadedNotice("json");
      window.setTimeout(() => setDownloadedNotice(""), 2400);
    }
  };

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      setMessage(text.slice(0, 1200));
    } catch {
      document.getElementById("scam-input")?.focus();
    }
  };

  const activeFamily =
    familyList.find((m) => m.id === selectedFamilyId) || familyList[0] || null;

  const mapFamilyError = (err: FamilyValidationError): string => {
    if (err === "duplicate_phone") return t("familyDuplicateError", lang);
    if (err === "limit_reached") return t("familyLimitNote", lang);
    return t("familyInvalidError", lang);
  };

  const handleSaveFamily = (e: React.FormEvent) => {
    e.preventDefault();
    setFamError("");
    const outcome = famEditingId
      ? updateTrustedFamilyMember(famEditingId, {
          name: famName,
          phone: famPhone,
          relation: famRelation,
        })
      : addTrustedFamilyMember({
          name: famName,
          phone: famPhone,
          relation: famRelation,
        });

    if (!outcome.ok) {
      setFamError(mapFamilyError(outcome.error));
      return;
    }

    setFamilyList(outcome.list);
    setSelectedFamilyId(outcome.contact.id || outcome.list[0]?.id || "");
    setFamEditingId(null);
    setFamName("");
    setFamRelation("");
    setFamPhone("");
    setFamFormOpen(false);
    setFamSaved(true);
    window.setTimeout(() => setFamSaved(false), 2200);
  };

  const handleRemoveFamilyMember = (id?: string) => {
    if (!id) return;
    const next = removeTrustedFamilyMember(id);
    setFamilyList(next);
    if (selectedFamilyId === id) {
      setSelectedFamilyId(next[0]?.id || "");
    }
    if (famEditingId === id) {
      setFamEditingId(null);
      setFamName("");
      setFamRelation("");
      setFamPhone("");
    }
    if (next.length === 0) {
      setFamFormOpen(true);
    }
  };

  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportText.trim()) return;
    try {
      await submitFeedback(`Scam checker review: ${reportText.trim().slice(0, 400)}`);
      setReportStatus(t("reportThanks", lang));
      setReportText("");
      setTimeout(() => setReportOpen(false), 1600);
    } catch {
      setReportStatus(t("reportFail", lang));
    }
  };

  const ruleReasons = result ? extractReasons(result, lang) : [];
  const aiSignals = result?.ai_signals?.filter(Boolean) || [];
  const riskScore = result ? Math.max(0, Math.min(100, Number(result.risk_score || 0))) : 0;

  const levelMeta = (level: ScamResult["risk_level"]) => {
    switch (level) {
      case "low":
        return {
          border: "border-emerald-300 dark:border-emerald-700",
          bg: "bg-emerald-50/70 dark:bg-emerald-950/35",
          stroke: "#16a34a",
          badgeText: "text-emerald-800 dark:text-emerald-200",
          icon: <ShieldCheck className="w-6 h-6 text-emerald-600 dark:text-emerald-400 shrink-0" />,
        };
      case "medium":
        return {
          border: "border-amber-300 dark:border-amber-700",
          bg: "bg-amber-50/70 dark:bg-amber-950/35",
          stroke: "#d97706",
          badgeText: "text-amber-900 dark:text-amber-200",
          icon: <AlertTriangle className="w-6 h-6 text-amber-600 dark:text-amber-400 shrink-0" />,
        };
      case "high":
      case "critical":
        return {
          border: "border-rose-400 dark:border-rose-700",
          bg: "bg-rose-50/80 dark:bg-rose-950/40",
          stroke: "#dc2626",
          badgeText: "text-rose-900 dark:text-rose-200",
          icon: <ShieldAlert className="w-6 h-6 text-rose-600 dark:text-rose-400 shrink-0" />,
        };
      default:
        return {
          border: "border-sky-300 dark:border-sky-700",
          bg: "bg-sky-50/70 dark:bg-sky-950/35",
          stroke: "#0284c7",
          badgeText: "text-sky-900 dark:text-sky-200",
          icon: <HelpCircle className="w-6 h-6 text-sky-600 dark:text-sky-400 shrink-0" />,
        };
    }
  };

  const meta = result ? levelMeta(result.risk_level) : null;
  const radius = 40;
  const circ = 2 * Math.PI * radius;
  const offset = circ - (riskScore / 100) * circ;

  const resultKey = result
    ? `${result.risk_score}-${result.category_code}-${(message || result.extracted_text || qrPayload || apkMeta?.fileName || "").slice(0, 60)}`
    : "";
  const activeShareUrl =
    remoteSyncLink && remoteSyncLink.resultKey === resultKey ? remoteSyncLink.shareUrl : undefined;
  const activeRemoteId =
    remoteSyncLink && remoteSyncLink.resultKey === resultKey ? remoteSyncLink.reviewId : undefined;

  const ensureRemoteCaregiverLink = async (): Promise<{ reviewId?: string; shareUrl?: string }> => {
    if (!result) return {};
    if (remoteSyncLink && remoteSyncLink.resultKey === resultKey) {
      return { reviewId: remoteSyncLink.reviewId, shareUrl: remoteSyncLink.shareUrl };
    }
    setCreatingShareLink(true);
    try {
      const categoryLabel =
        SCAM_CATEGORIES[lang]?.[result.category_code] ||
        SCAM_CATEGORIES.en[result.category_code] ||
        result.category_code;
      const snippetText =
        message || result.extracted_text || qrPayload || apkMeta?.fileName || result.ai_summary || categoryLabel;
      const created = await createRemoteCaregiverLink({
        familyName: activeFamily?.name || "Family Caregiver",
        riskLevel: result.risk_level,
        riskScore: Math.round(Number(result.risk_score || 0)),
        category: categoryLabel,
        snippet: snippetText,
      });
      if (created?.token && typeof window !== "undefined") {
        const shareUrl = `${window.location.origin}/?caregiver=${encodeURIComponent(created.token)}`;
        setRemoteSyncLink({ reviewId: created.id, shareUrl, resultKey });
        return { reviewId: created.id, shareUrl };
      }
      return {};
    } finally {
      setCreatingShareLink(false);
    }
  };

  const shareSummaryText = result
    ? buildScamShareText(
        result,
        message || qrPayload || apkMeta?.fileName || "",
        lang,
        activeFamily?.name,
        activeShareUrl
      )
    : "";
  const canNativeShare = typeof navigator !== "undefined" && typeof navigator.share === "function";
  const hasAnyInput = Boolean(message.trim() || photo || qrPayload || apkMeta);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-4xl mx-auto space-y-6"
    >
      {/* Header Banner */}
      <section className="rounded-3xl bg-gradient-to-br from-[#0b2a3c] to-[#0a6b69] text-white overflow-hidden shadow-md sc-hero-panel">
        <div className="grid grid-cols-1 md:grid-cols-12 items-stretch">
          <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-center space-y-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold flex items-center gap-3">
              <ShieldCheck className="w-8 h-8 text-amber-300 shrink-0" />
              <span>{t("scamTitle", lang)}</span>
            </h1>
            <p className="text-teal-50/90 text-base sm:text-lg">{t("scamHero", lang)}</p>
            <p className="text-xs sm:text-sm text-teal-100/80 pt-1">
              {t("scamSubtitleBadges", lang)}
            </p>
          </div>
          <div className="md:col-span-5 relative min-h-[160px] bg-slate-900/30">
            {!bannerFailed ? (
              <img
                src={SCAM_BANNER}
                alt="Protective shield guarding a smartphone against scam messages"
                referrerPolicy="no-referrer"
                onError={() => setBannerFailed(true)}
                className="w-full h-full object-cover min-h-[160px]"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center p-6">
                <ShieldCheck className="w-16 h-16 text-teal-200" />
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Threat Database Status Bar */}
      {threatDb && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm sc-surface">
          <div className="flex flex-wrap items-center gap-2 text-slate-700 dark:text-slate-200 sc-text-muted">
            <Globe className="w-4 h-4 text-[#0c7c7b] dark:text-teal-400 shrink-0" />
            <strong className="text-slate-900 dark:text-slate-100">{t("scamThreatDbTitle", lang)}:</strong>
            <span>
              {threatDb.status} · {threatDb.openPhishEntriesCount} URLs
            </span>
            {threatDb.lastUpdated && (
              <span className="tabular-nums">
                · {new Date(threatDb.lastUpdated).toLocaleTimeString()}
              </span>
            )}
            {threatDb.sourceVerified && (
              <span className="text-emerald-700 dark:text-emerald-400 font-bold">✓</span>
            )}
          </div>
          <button
            type="button"
            disabled={refreshingDb}
            onClick={handleRefreshThreatFeed}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-50 cursor-pointer sc-surface"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshingDb ? "animate-spin" : ""}`} />
            <span>{t("scamThreatDbRefresh", lang)}</span>
          </button>
        </div>
      )}

      {/* Opt-In Remote Lookup Banner */}
      {(!remoteLookupOptIn || result?.remote_lookup_enabled === false) && (
        <div className="rounded-2xl border border-amber-200 dark:border-amber-800 bg-amber-50/80 dark:bg-amber-950/40 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm text-amber-950 dark:text-amber-100">
          <span>{t("scamRemoteOffBanner", lang)}</span>
          <button
            type="button"
            onClick={handleEnableRemoteLookup}
            className="px-3.5 py-1.5 rounded-lg bg-[#0c7c7b] text-white font-bold hover:bg-[#09595a] cursor-pointer whitespace-nowrap sc-btn-primary"
          >
            {t("scamRemoteEnableBtn", lang)}
          </button>
        </div>
      )}

      {/* Input Card */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm space-y-4 sc-surface">
        <p className="text-sm sm:text-base text-slate-700 dark:text-slate-200 font-medium sc-text-muted">
          {copy.prompt}
        </p>

        <div className="relative overflow-hidden rounded-2xl border border-slate-300 dark:border-slate-700 focus-within:border-[#0c7c7b] focus-within:ring-4 focus-within:ring-teal-500/15 transition-all">
          <label htmlFor="scam-input" className="sr-only">
            {copy.input}
          </label>
          <textarea
            id="scam-input"
            rows={5}
            maxLength={1200}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={copy.placeholder}
            className="w-full p-4 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 text-base sm:text-lg focus:outline-none resize-y"
          />
          {scanning && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-teal-400/35 to-transparent border-t-2 border-[#0c7c7b] animate-scan-beam"
            />
          )}
        </div>

        {/* Hidden file inputs for Screenshot, QR Image, and Static APK Inspection */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handlePhotoChange}
          className="hidden"
        />
        <input
          ref={qrFileInputRef}
          type="file"
          accept="image/*"
          onChange={handleQrImageChange}
          className="hidden"
        />
        <input
          ref={apkFileInputRef}
          type="file"
          accept=".apk,.xapk,application/vnd.android.package-archive,application/octet-stream"
          onChange={handleApkChange}
          className="hidden"
        />

        {/* Camera QR Live Modal */}
        {cameraOpen && (
          <div className="rounded-2xl border-2 border-teal-400 bg-slate-950 p-4 space-y-3 text-white">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-bold flex items-center gap-2">
                <Camera className="w-4 h-4 text-teal-400" />
                <span>{t("scamQrCameraBtn", lang)}</span>
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => void decodeCurrentVideoFrame(true)}
                  className="px-3 py-1.5 rounded-lg bg-[#0c7c7b] text-white text-xs font-bold hover:bg-[#09595a] cursor-pointer"
                >
                  Capture &amp; Scan
                </button>
                <button
                  type="button"
                  onClick={stopCamera}
                  className="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-bold cursor-pointer"
                >
                  {t("cancelBtn", lang)}
                </button>
              </div>
            </div>
            <video
              ref={videoRef}
              playsInline
              muted
              className="w-full max-h-64 rounded-xl bg-black object-cover"
            />
            {cameraError && <p className="text-xs text-rose-300">{cameraError}</p>}
          </div>
        )}

        {/* Attached Screenshot / QR / APK Previews */}
        {photo && (
          <div className="rounded-2xl border border-teal-200 dark:border-teal-800 bg-teal-50/60 dark:bg-teal-950/30 p-3.5 flex flex-wrap items-center gap-4 sc-surface-muted">
            <img
              src={photo.previewUrl}
              alt="Uploaded screenshot preview"
              className="w-20 h-20 object-cover rounded-xl border border-slate-200 bg-white shrink-0"
            />
            <div className="flex-1 min-w-0 space-y-1.5">
              <p className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">{photo.name}</p>
              <p className="text-xs text-[#09595a] dark:text-teal-300 font-semibold">
                {t("scamPhotoReady", lang)}
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex flex-wrap items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200">
                  <span>{t("scamOcrLangLabel", lang)}:</span>
                  <select
                    aria-label={t("scamOcrLangLabel", lang)}
                    value={ocrLang}
                    onChange={(e) => setOcrLang(e.target.value as Lang)}
                    className="px-2 py-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-900 dark:text-slate-100"
                  >
                    <option value="en">English (eng)</option>
                    <option value="kn">ಕನ್ನಡ + English (kan+eng)</option>
                    <option value="ta">தமிழ் + English (tam+eng)</option>
                    <option value="hi">हिन्दी + English (hin+eng)</option>
                  </select>
                </label>

                <button
                  type="button"
                  disabled={cachingOcr}
                  onClick={async () => {
                    setCachingOcr(true);
                    try {
                      const res = await prewarmOfflineRegionalPack([ocrLang, "en"]);
                      setOfflinePack(res.status);
                    } finally {
                      setCachingOcr(false);
                    }
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-teal-300 dark:border-teal-700 bg-white dark:bg-slate-900 text-[11px] font-bold text-[#09595a] dark:text-teal-300 hover:bg-teal-50 cursor-pointer sc-surface"
                >
                  <Download className="w-3 h-3" />
                  <span>
                    {cachingOcr
                      ? t("offlinePackDownloading", lang)
                      : offlinePack.ready
                      ? t("offlinePackReady", lang)
                      : t("offlinePackBtn", lang)}
                  </span>
                </button>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setPhoto(null)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 cursor-pointer sc-surface"
            >
              <X className="w-3.5 h-3.5" />
              <span>{t("scamPhotoClear", lang)}</span>
            </button>
          </div>
        )}

        {qrPayload && (
          <div className="rounded-2xl border border-amber-300 dark:border-amber-700 bg-amber-50/70 dark:bg-amber-950/30 p-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0 flex-1">
              <p className="text-xs font-extrabold uppercase tracking-wider text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
                <QrCode className="w-4 h-4" />
                <span>{t("scamQrTitle", lang)}</span>
              </p>
              <p className="text-xs font-mono text-slate-800 dark:text-slate-200 truncate mt-0.5">
                {qrPayload}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setQrPayload("");
                setQrConfirmedOpen(false);
              }}
              className="px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold cursor-pointer"
            >
              {t("clear", lang)}
            </button>
          </div>
        )}

        {apkMeta && (
          <div className="rounded-2xl border border-rose-300 dark:border-rose-700 bg-rose-50/70 dark:bg-rose-950/30 p-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0 flex-1">
              <p className="text-xs font-extrabold uppercase tracking-wider text-rose-800 dark:text-rose-300 flex items-center gap-1.5">
                <FileWarning className="w-4 h-4" />
                <span>{t("scamApkTitle", lang)}</span>
              </p>
              <p className="text-xs font-mono text-slate-800 dark:text-slate-200 truncate mt-0.5">
                {apkMeta.fileName} · {Math.round((apkMeta.sizeBytes || 0) / 1024)} KB ·{" "}
                {apkMeta.permissions?.length || 0} permissions
              </p>
            </div>
            <button
              type="button"
              onClick={() => setApkMeta(null)}
              className="px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold cursor-pointer"
            >
              {t("clear", lang)}
            </button>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={scanning || !hasAnyInput}
              onClick={handleScan}
              className="sc-senior-target inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#0c7c7b] text-white font-bold text-base hover:bg-[#09595a] disabled:opacity-50 transition-all cursor-pointer shadow-sm sc-btn-primary whitespace-nowrap shrink-0"
            >
              <Search className="w-5 h-5" />
              <span>{scanning ? copy.checking : copy.scan}</span>
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="sc-senior-target inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-teal-300 dark:border-teal-700 bg-teal-50/70 dark:bg-teal-950/40 text-[#09595a] dark:text-teal-200 font-bold hover:bg-teal-100 dark:hover:bg-teal-900/50 cursor-pointer sc-surface whitespace-nowrap shrink-0 text-sm"
            >
              <ImagePlus className="w-4 h-4" />
              <span>{t("scamUploadBtn", lang)}</span>
            </button>

            <button
              type="button"
              onClick={() => qrFileInputRef.current?.click()}
              className="sc-senior-target inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-amber-300 dark:border-amber-700 bg-amber-50/70 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 font-bold hover:bg-amber-100 cursor-pointer sc-surface whitespace-nowrap shrink-0 text-sm"
            >
              <QrCode className="w-4 h-4" />
              <span>{t("scamQrBtn", lang)}</span>
            </button>

            <button
              type="button"
              onClick={handleOpenCameraQr}
              className="sc-senior-target inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 font-semibold hover:bg-slate-50 cursor-pointer sc-surface whitespace-nowrap shrink-0 text-sm"
            >
              <Camera className="w-4 h-4 text-[#0c7c7b] dark:text-teal-400" />
              <span>{t("scamQrCameraBtn", lang)}</span>
            </button>

            <button
              type="button"
              onClick={() => apkFileInputRef.current?.click()}
              className="sc-senior-target inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-rose-200 dark:border-rose-800 bg-rose-50/60 dark:bg-rose-950/30 text-rose-800 dark:text-rose-200 font-bold hover:bg-rose-100 cursor-pointer sc-surface whitespace-nowrap shrink-0 text-sm"
            >
              <FileWarning className="w-4 h-4" />
              <span>{t("scamApkBtn", lang)}</span>
            </button>

            <button
              type="button"
              onClick={() => setQrTextInputOpen((v) => !v)}
              className="sc-senior-target inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-amber-200 dark:border-amber-800 bg-white dark:bg-slate-800 text-amber-900 dark:text-amber-200 font-semibold hover:bg-amber-50 dark:hover:bg-slate-700 cursor-pointer sc-surface whitespace-nowrap shrink-0 text-sm"
            >
              <QrCode className="w-4 h-4" />
              <span>Paste QR / UPI</span>
            </button>

            <button
              type="button"
              onClick={handlePaste}
              className="sc-senior-target inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 cursor-pointer sc-surface whitespace-nowrap shrink-0 text-sm"
            >
              <ClipboardPaste className="w-4 h-4" />
              <span>{t("paste", lang)}</span>
            </button>

            {hasAnyInput && (
              <button
                type="button"
                onClick={() => {
                  setMessage("");
                  setPhoto(null);
                  setQrPayload("");
                  setQrTextDraft("");
                  setApkMeta(null);
                  setQrConfirmedOpen(false);
                  setResult(null);
                  setLatestInputPreview("");
                  setLatestScannedAt("");
                  writeLatestScanSnapshot(null);
                  setErrorMsg("");
                }}
                className="sc-senior-target inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 cursor-pointer sc-surface whitespace-nowrap shrink-0 text-sm"
              >
                <X className="w-4 h-4" />
                <span>{t("clear", lang)}</span>
              </button>
            )}
          </div>

          {qrTextInputOpen && (
            <div className="w-full rounded-xl border border-amber-300 dark:border-amber-700 bg-amber-50/60 dark:bg-amber-950/30 p-3 flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={qrTextDraft}
                onChange={(e) => setQrTextDraft(e.target.value)}
                placeholder="Paste QR link or upi://pay?... payload to inspect safely"
                maxLength={500}
                className="flex-1 min-w-[200px] min-h-[40px] px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-slate-100"
              />
              <button
                type="button"
                disabled={!qrTextDraft.trim()}
                onClick={() => {
                  const val = qrTextDraft.trim();
                  if (!val) return;
                  setQrPayload(val);
                  setQrConfirmedOpen(false);
                  setQrTextInputOpen(false);
                  void runScanWithOverrides(message, photo, val, apkMeta);
                }}
                className="px-3.5 py-2 rounded-lg bg-[#0c7c7b] text-white text-xs font-bold hover:bg-[#09595a] disabled:opacity-50 cursor-pointer sc-btn-primary"
              >
                Inspect QR
              </button>
            </div>
          )}

          {/* Quick test examples + AI Engine selector */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <label className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300 font-semibold sc-text-muted">
              <Cpu className="w-3.5 h-3.5 text-[#0c7c7b] dark:text-teal-400" />
              <span>{t("scamEngineLabel", lang)}:</span>
              <select
                aria-label={t("scamEngineLabel", lang)}
                value={provider}
                onChange={(e) => setProvider(e.target.value as AiProviderPreference)}
                className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 font-semibold sc-surface-muted"
              >
                <option value="auto">{t("scamEngineAuto", lang)}</option>
                <option value="gemini">{t("scamEngineGemini", lang)}</option>
                <option value="ollama">
                  {t("scamEngineOllama", lang)}
                  {providersInfo?.ollama?.available ? " ✓" : ""}
                </option>
              </select>
            </label>

            <span className="text-slate-500 dark:text-slate-400 font-semibold ml-1 sc-text-muted">
              {t("exTry", lang)}:
            </span>
            {[
              { label: t("exKyc", lang), value: t("exKycText", lang), key: "exKycText" },
              { label: t("exPrize", lang), value: t("exPrizeText", lang), key: "exPrizeText" },
              { label: t("exSafe", lang), value: t("exSafeText", lang), key: "exSafeText" },
              { label: "Scam Call", value: "+923001234567", key: "exPhoneTest" },
            ].map((ex) => (
              <button
                key={ex.key}
                type="button"
                onClick={() => {
                  setMessage(ex.value);
                  document.getElementById("scam-input")?.focus();
                }}
                className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold hover:border-teal-300 hover:bg-teal-50 dark:hover:bg-slate-700 transition-colors cursor-pointer whitespace-nowrap shrink-0 sc-surface-muted"
              >
                {ex.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Scanning State */}
      {scanning && (
        <div
          role="status"
          aria-live="polite"
          className="rounded-2xl border border-teal-200 dark:border-teal-800 bg-teal-50/70 dark:bg-teal-950/35 p-6 flex items-center gap-4 sc-surface-muted"
        >
          <div className="w-8 h-8 rounded-full border-4 border-teal-200 border-t-[#0c7c7b] animate-spin shrink-0" />
          <div>
            <p className="font-bold text-slate-800 dark:text-slate-100">{copy.checking}</p>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 sc-text-muted">
              {photo
                ? "OCR · QR · URL · Unified Risk Engine"
                : t("scamSubtitleBadges", lang)}
            </p>
          </div>
        </div>
      )}

      {/* Error State with Retry */}
      {errorMsg && (
        <ErrorBanner
          message={errorMsg}
          retryLabel={t("retryBtn", lang)}
          onRetry={handleScan}
        />
      )}

      {/* Unified Scam Risk Result Report */}
      {result && meta && (
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          aria-live="polite"
          className={`rounded-3xl border-2 ${meta.border} ${meta.bg} p-6 sm:p-8 shadow-md space-y-5 sc-surface`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center gap-5">
            {/* Risk Gauge */}
            <div className="relative w-24 h-24 shrink-0 flex items-center justify-center bg-white dark:bg-slate-900 rounded-full shadow-sm sc-surface">
              <svg className="w-24 h-24 -rotate-90" viewBox="0 0 96 96" aria-hidden="true">
                <circle cx="48" cy="48" r={radius} fill="none" stroke="#e2e8f0" strokeWidth="8" />
                <circle
                  cx="48"
                  cy="48"
                  r={radius}
                  fill="none"
                  stroke={meta.stroke}
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={circ}
                  strokeDashoffset={offset}
                  className="transition-all duration-700"
                />
              </svg>
              <div className="absolute text-center">
                <span className="block text-xl font-extrabold tabular-nums text-slate-900 dark:text-white leading-none">
                  {riskScore}
                </span>
                <span className="text-[11px] font-mono text-slate-500 dark:text-slate-300 sc-text-muted">/100</span>
              </div>
            </div>

            <div className="space-y-1.5 flex-1">
              <div className="flex flex-wrap items-center gap-2.5">
                {meta.icon}
                <h2 className={`text-xl sm:text-2xl font-extrabold ${meta.badgeText}`}>
                  {copy[result.risk_level] || copy.unknown}
                </h2>
              </div>
              <p className="text-sm sm:text-base text-slate-700 dark:text-slate-200 sc-text-muted">
                {copy.category}:{" "}
                <strong className="text-slate-900 dark:text-white">
                  {SCAM_CATEGORIES[lang]?.[result.category_code] ||
                    SCAM_CATEGORIES.en[result.category_code] ||
                    copy.review}
                </strong>
                {typeof result.confidence_score === "number" && (
                  <>
                    {" "}· {t("scamConfidence", lang)}:{" "}
                    <strong className="text-slate-900 dark:text-white tabular-nums">
                      {result.confidence?.toUpperCase()} ({result.confidence_score}%)
                    </strong>
                  </>
                )}
              </p>
              {result.ai_summary && (
                <p className="text-sm sm:text-base text-slate-800 dark:text-slate-100 pt-1 leading-relaxed">
                  {result.ai_summary}
                </p>
              )}
            </div>
          </div>

          {/* QR Pre-Open Safety Gate */}
          {result.qr_analysis?.detected && (
            <div className="rounded-2xl border-2 border-amber-400 dark:border-amber-600 bg-amber-50/90 dark:bg-amber-950/40 p-4 space-y-3">
              <div className="flex items-start gap-2.5">
                <QrCode className="w-5 h-5 text-amber-700 dark:text-amber-300 shrink-0 mt-0.5" />
                <div className="space-y-1 flex-1 min-w-0">
                  <h3 className="text-sm font-extrabold text-amber-950 dark:text-amber-100">
                    {t("scamQrTitle", lang)} ({result.qr_analysis.payloadType.toUpperCase()}) ·{" "}
                    {Math.round(Number(result.qr_analysis.score || 0))}/100
                  </h3>
                  <p className="text-xs font-mono text-slate-800 dark:text-slate-200 break-all">
                    {result.qr_analysis.rawPreview}
                  </p>
                  {(result.qr_analysis.destinationDomain || result.qr_analysis.upiPayee) && (
                    <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      {result.qr_analysis.destinationDomain
                        ? `Destination: ${result.qr_analysis.destinationDomain}`
                        : `UPI Payee: ${result.qr_analysis.upiPayee}${
                            result.qr_analysis.upiAmount ? ` (₹${result.qr_analysis.upiAmount})` : ""
                          }`}
                    </p>
                  )}
                  {result.qr_analysis.warnings.map((w, idx) => (
                    <p key={idx} className="text-xs font-semibold text-rose-800 dark:text-rose-200">
                      • {w}
                    </p>
                  ))}
                  <p className="text-xs font-semibold text-amber-900 dark:text-amber-200">
                    {t("scamQrSafeNote", lang)}
                  </p>
                </div>
              </div>

              {result.qr_analysis.payloadType !== "unsafe" &&
                /^https?:\/\//i.test(result.qr_analysis.rawPreview) &&
                result.risk_level !== "critical" && (
                  <div className="pt-2 border-t border-amber-300/70 dark:border-amber-700 flex flex-wrap items-center justify-between gap-2">
                    <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-800 dark:text-slate-200 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={qrConfirmedOpen}
                        onChange={(e) => setQrConfirmedOpen(e.target.checked)}
                        className="w-4 h-4 accent-amber-600"
                      />
                      <span>{t("scamQrOpenWarn", lang)}</span>
                    </label>
                    {qrConfirmedOpen && (
                      <a
                        href={result.qr_analysis.rawPreview}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-bold hover:bg-slate-800"
                      >
                        <span>{t("scamQrOpenLink", lang)}</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                )}
            </div>
          )}

          {/* APK Static Security Report */}
          {result.apk_analysis?.detected && (
            <div className="rounded-2xl border border-rose-300 dark:border-rose-700 bg-white/95 dark:bg-slate-900 p-4 space-y-2 sc-surface">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-extrabold uppercase tracking-wider text-rose-700 dark:text-rose-300 flex items-center gap-1.5">
                  <Lock className="w-4 h-4" />
                  <span>{t("scamApkTitle", lang)}</span>
                </p>
                <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300">
                  Risk {Math.round(Number(result.apk_analysis.score || 0))}/100 · Read-Only · Never Installed
                </span>
              </div>
              {(result.apk_analysis.fileName || result.apk_analysis.packageName) && (
                <p className="text-xs font-mono text-slate-800 dark:text-slate-200 break-all">
                  {result.apk_analysis.fileName || "APK"}
                  {result.apk_analysis.packageName ? ` · ${result.apk_analysis.packageName}` : ""}
                  {typeof result.apk_analysis.sizeBytes === "number" && result.apk_analysis.sizeBytes > 0
                    ? ` · ${Math.max(1, Math.round(result.apk_analysis.sizeBytes / 1024))} KB`
                    : ""}
                </p>
              )}
              <p className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                {result.apk_analysis.signingStatus === "present"
                  ? t("scamApkCertPresent", lang)
                  : result.apk_analysis.signingStatus === "missing"
                  ? t("scamApkCertMissing", lang)
                  : result.apk_analysis.certificateSummary ||
                    "External APK link (signing certificate unverified until inspected)"}
                {result.apk_analysis.sha256 ? ` · SHA-256: ${result.apk_analysis.sha256.slice(0, 16)}…` : ""}
              </p>
              {result.apk_analysis.riskyPermissions.length > 0 && (
                <p className="text-xs text-rose-700 dark:text-rose-300 font-semibold break-words">
                  {t("scamApkPerms", lang)}: {result.apk_analysis.riskyPermissions.join(", ")}
                </p>
              )}
              {result.apk_analysis.reasons.map((r, i) => (
                <p key={i} className="text-xs text-slate-700 dark:text-slate-300 sc-text-muted">
                  • {r}
                </p>
              ))}
            </div>
          )}

          {/* Extracted text from screenshot */}
          {result.extracted_text && (
            <div className="rounded-2xl bg-white/90 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-4 space-y-2 sc-surface">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#0c7c7b] dark:text-teal-400 flex items-center gap-1.5">
                  <FileText className="w-4 h-4" />
                  <span>{t("scamExtracted", lang)}</span>
                </p>
                <button
                  type="button"
                  onClick={() =>
                    Speech.speak(result.extracted_text || "", {
                      allowAiVoice: readCachedConsent().voiceAiOptIn,
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:bg-teal-50 dark:hover:bg-slate-700 cursor-pointer sc-surface-muted"
                >
                  <Volume2 className="w-3.5 h-3.5 text-[#0c7c7b] dark:text-teal-400" />
                  <span>{t("scamReadExtracted", lang)}</span>
                </button>
              </div>
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 whitespace-pre-wrap break-words font-mono sc-text-muted">
                {result.extracted_text}
              </p>
            </div>
          )}

          {result.suspicious_url && (
            <div className="flex items-center gap-2.5 p-3.5 rounded-xl bg-amber-100/80 dark:bg-amber-950/50 border border-amber-300 dark:border-amber-700 text-amber-950 dark:text-amber-100 text-sm font-semibold">
              <Link2 className="w-5 h-5 shrink-0" />
              <span>{copy.linkFound}</span>
            </div>
          )}

          {/* Unified Evidence Trail */}
          {result.evidence && result.evidence.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300 sc-text-muted">
                {t("scamEvidenceTitle", lang)}
              </p>
              {result.evidence.map((ev, i) => (
                <div
                  key={`ev-${i}`}
                  className="flex items-start gap-2.5 p-3 rounded-xl bg-white/95 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-800 dark:text-slate-100 sc-surface"
                >
                  <AlertTriangle
                    className={`w-4 h-4 mt-0.5 shrink-0 ${
                      ev.severity === "critical" || ev.severity === "high"
                        ? "text-rose-600 dark:text-rose-400"
                        : "text-amber-600 dark:text-amber-400"
                    }`}
                  />
                  <div className="flex-1 min-w-0">
                    <span className="font-bold">{ev.factor}</span>
                    <span className="text-slate-500 dark:text-slate-400"> · {ev.source}</span>
                    <p className="text-slate-700 dark:text-slate-200 mt-0.5">{ev.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* AI findings & pattern warnings */}
          {(aiSignals.length > 0 || ruleReasons.length > 0) && (
            <div className="space-y-2">
              {aiSignals.map((sig, i) => (
                <div
                  key={`ai-${i}`}
                  className="flex items-start gap-2.5 p-3 rounded-xl bg-white/95 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm sm:text-base text-slate-800 dark:text-slate-100 sc-surface"
                >
                  {result.risk_level === "low" ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 mt-1 shrink-0" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 mt-1 shrink-0" />
                  )}
                  <span>{sig}</span>
                </div>
              ))}
              {ruleReasons.map((r, i) => (
                <div
                  key={`rule-${i}`}
                  className="flex items-start gap-2.5 p-3 rounded-xl bg-white/90 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm sm:text-base text-slate-800 dark:text-slate-100 sc-surface"
                >
                  <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 mt-1 shrink-0" />
                  <span>{r}</span>
                </div>
              ))}
            </div>
          )}

          {/* Score Breakdown */}
          {result.risk_breakdown && (
            <div className="rounded-2xl bg-white/85 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-4 space-y-2.5 sc-surface">
              <p className="text-xs font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300 sc-text-muted">
                {t("scamBreakdownTitle", lang)}
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 text-center">
                {[
                  { label: t("scamRuleScore", lang), val: result.risk_breakdown.rule_score },
                  { label: t("scamUrlScore", lang), val: result.risk_breakdown.url_score },
                  { label: t("scamPhoneScore", lang), val: result.risk_breakdown.phone_score },
                  { label: "APK", val: result.risk_breakdown.apk_score ?? 0 },
                  { label: "QR", val: result.risk_breakdown.qr_score ?? 0 },
                  { label: t("scamAiScore", lang), val: result.risk_breakdown.ai_score },
                ].map((item, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 px-2.5 py-2 sc-surface-muted"
                  >
                    <span className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 sc-text-muted">
                      {item.label}
                    </span>
                    <strong className="text-sm sm:text-base font-extrabold tabular-nums text-slate-900 dark:text-white">
                      {Math.round(Number(item.val || 0))}/100
                    </strong>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Live Threat-Intel & Link Redirect Chain */}
          <div className="rounded-2xl bg-white/85 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-4 space-y-2.5 sc-surface">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-slate-100">
              <Globe className="w-4 h-4 text-[#0c7c7b] dark:text-teal-400" />
              <span>{t("liveChecks", lang)}</span>
            </div>

            {result.live_feeds_checked && result.live_feeds_checked.length > 0 && (
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 sc-text-muted">
                {result.live_feeds_checked.join(" · ")}
              </p>
            )}

            {result.urls && result.urls.length > 0 ? (
              <ul className="space-y-2 text-slate-700 dark:text-slate-200 sc-text-muted">
                {result.urls.map((uItem, idx) => (
                  <li key={idx} className="space-y-1 text-xs sm:text-sm">
                    <div className="font-mono break-all">
                      <strong>{uItem.host || "URL"}</strong> · {copy.urlScore}:{" "}
                      {Number(uItem.score || 0)}/100 ·{" "}
                      {uItem.reputation?.checked?.length
                        ? uItem.reputation.checked.join(", ")
                        : copy.noProvider}
                      {uItem.impersonatedBrand
                        ? ` · ${uItem.impersonatedBrand} (${uItem.verifiedDomainHint})`
                        : ""}
                    </div>
                    {uItem.probe && (
                      <div className="text-xs text-slate-600 dark:text-slate-300 sc-text-muted">
                        {t("scamWebsiteProbe", lang)}:{" "}
                        {uItem.probe.blockedReason
                          ? uItem.probe.blockedReason
                          : [
                              uItem.probe.usesHttps ? "HTTPS" : "HTTP (no encryption)",
                              typeof uItem.probe.statusCode === "number"
                                ? `Status ${uItem.probe.statusCode}`
                                : uItem.probe.reachable === false
                                ? "Unreachable"
                                : "",
                              uItem.probe.redirectHops && uItem.probe.redirectHops > 0
                                ? `${uItem.probe.redirectHops} redirect(s) → ${uItem.probe.finalHost || ""}`
                                : "",
                            ]
                              .filter(Boolean)
                              .join(" · ")}
                        {uItem.probe.redirectChain && uItem.probe.redirectChain.length > 1 && (
                          <div className="mt-1 font-mono text-[11px] break-all">
                            {t("scamRedirectChain", lang)}: {uItem.probe.redirectChain.join(" → ")}
                          </div>
                        )}
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 sc-text-muted">
                {t("noLive", lang)}
              </p>
            )}

            {result.grounding_sources && result.grounding_sources.length > 0 && (
              <div className="pt-2 border-t border-slate-200/80 dark:border-slate-700 space-y-1">
                <ul className="space-y-1">
                  {result.grounding_sources
                    .filter((src) => /^https?:\/\//i.test(src.uri || ""))
                    .map((src, i) => (
                      <li key={i} className="text-xs">
                        <a
                          href={src.uri}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[#0c7c7b] dark:text-teal-400 font-semibold hover:underline max-w-full"
                        >
                          <span className="truncate max-w-md">{src.title}</span>
                          <ExternalLink className="w-3 h-3 shrink-0" />
                        </a>
                      </li>
                    ))}
                </ul>
              </div>
            )}
          </div>

          {/* Scam Phone Number Intelligence */}
          {result.phone_signals && result.phone_signals.length > 0 && (() => {
            const allVerified = result.phone_signals.every(
              (p) => p.riskType === "verified_official_helpline"
            );
            return (
              <div
                className={`rounded-2xl border p-4 space-y-2 text-sm ${
                  allVerified
                    ? "border-emerald-300 dark:border-emerald-700 bg-emerald-50/75 dark:bg-emerald-950/35 text-emerald-950 dark:text-emerald-100"
                    : "border-rose-300 dark:border-rose-700 bg-rose-50/70 dark:bg-rose-950/35 text-rose-900 dark:text-rose-100"
                }`}
              >
                <p className="text-xs font-extrabold uppercase tracking-wider flex items-center gap-1.5">
                  <PhoneCall className="w-4 h-4 shrink-0" />
                  <span>{t("scamPhoneScore", lang)}</span>
                </p>
                <ul className="list-disc pl-5 space-y-1.5">
                  {result.phone_signals.map((p, idx) => (
                    <li key={idx}>
                      <strong className="font-mono">{p.masked}</strong>
                      {typeof p.score === "number" ? ` (${p.score}/100)` : ""} — {p.reason}
                      {(p.source || p.reportedDate) && (
                        <span className="block text-xs opacity-85">
                          {p.source ? `${t("alertsSource", lang)}: ${p.source}` : ""}
                          {p.source && p.reportedDate ? " · " : ""}
                          {p.reportedDate || ""}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            );
          })()}

          {/* Recommended Actions */}
          {result.recommended_actions && result.recommended_actions.length > 0 && (
            <div className="rounded-2xl bg-white/90 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-4 space-y-1.5 sc-surface">
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#0c7c7b] dark:text-teal-400">
                {t("scamActionsTitle", lang)}
              </p>
              <ul className="list-disc pl-5 text-xs sm:text-sm text-slate-800 dark:text-slate-100 space-y-1">
                {result.recommended_actions.map((act, idx) => (
                  <li key={idx}>{act}</li>
                ))}
              </ul>
            </div>
          )}

          <p className="text-base font-bold text-slate-900 dark:text-white pt-1">
            {result.safe_next_step ||
              (result.risk_level === "unknown"
                ? copy.unknownNote
                : ["medium", "high", "critical"].includes(result.risk_level)
                ? copy.tips
                : copy.ok)}
          </p>

          <div className="text-xs text-slate-500 dark:text-slate-400 space-y-1 sc-text-muted">
            {result.analysis_scope && <p>{result.analysis_scope}</p>}
            {(result.checked_at || result.engine) && (
              <p className="tabular-nums">
                {result.checked_at ? `${t("checkedAt", lang)}: ${result.checked_at}` : ""}
                {result.checked_at && result.engine ? " · " : ""}
                {result.engine ? `${t("scamEngineLabel", lang)}: ${result.engine}` : ""}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => {
                const next = !familyOpen;
                if (next) {
                  const fresh = readTrustedFamilyList();
                  setFamilyList(fresh);
                  if (!fresh.some((m) => m.id === selectedFamilyId)) {
                    setSelectedFamilyId(fresh[0]?.id || "");
                  }
                  if (fresh.length === 0) setFamFormOpen(true);
                  void ensureRemoteCaregiverLink();
                }
                setFamilyOpen(next);
              }}
              className="sc-senior-target inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-400 text-slate-950 font-extrabold hover:bg-amber-300 transition-colors cursor-pointer shadow-sm sc-btn-primary whitespace-nowrap shrink-0"
            >
              <Users className="w-4 h-4" />
              <span>{t("askFamilyBtn", lang)}</span>
            </button>

            <button
              type="button"
              onClick={() => Speech.playPage()}
              className="sc-senior-target inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 font-semibold hover:bg-slate-50 cursor-pointer sc-surface"
            >
              <Volume2 className="w-4 h-4 text-[#0c7c7b] dark:text-teal-400" />
              <span>{t("read", lang)}</span>
            </button>

            <button
              type="button"
              onClick={() => handleDownloadScanReport("json")}
              className="sc-senior-target inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 font-semibold hover:bg-slate-50 cursor-pointer sc-surface"
            >
              {downloadedNotice === "json" ? (
                <Check className="w-4 h-4 text-emerald-600" />
              ) : (
                <Download className="w-4 h-4 text-[#0c7c7b] dark:text-teal-400" />
              )}
              <span>{downloadedNotice === "json" ? t("savedBtn", lang) : `${t("scamDownloadReport", lang)} (JSON)`}</span>
            </button>

            <button
              type="button"
              onClick={() => handleDownloadScanReport("txt")}
              className="sc-senior-target inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 font-semibold hover:bg-slate-50 cursor-pointer sc-surface"
            >
              {downloadedNotice === "txt" ? (
                <Check className="w-4 h-4 text-emerald-600" />
              ) : (
                <FileText className="w-4 h-4 text-[#0c7c7b] dark:text-teal-400" />
              )}
              <span>{downloadedNotice === "txt" ? t("savedBtn", lang) : `${t("scamDownloadReport", lang)} (TXT)`}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setReportOpen((v) => !v);
                setReportStatus("");
              }}
              className="sc-senior-target inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-800 font-semibold text-slate-700 dark:text-slate-200 hover:bg-white cursor-pointer sc-surface"
            >
              <Flag className="w-4 h-4" />
              <span>{t("scamFeedback", lang)}</span>
            </button>
          </div>

          {familyOpen && (
            <div className="mt-3 p-5 rounded-2xl bg-white dark:bg-slate-900 border border-amber-300 dark:border-amber-700 space-y-4 sc-surface">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h3 className="font-extrabold text-base text-slate-900 dark:text-white flex items-center gap-2">
                    <Users className="w-4 h-4 text-[#0c7c7b] dark:text-teal-400" />
                    <span>{t("askFamilyBtn", lang)}</span>
                  </h3>
                  {activeFamily?.name && (
                    <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 mt-0.5 sc-text-muted">
                      {activeFamily.name}
                      {activeFamily.relation ? ` (${activeFamily.relation})` : ""}
                      {activeFamily.phone ? ` · ${activeFamily.phone}` : ""}
                    </p>
                  )}
                </div>
                {!famFormOpen && familyList.length < MAX_FAMILY_MEMBERS && (
                  <button
                    type="button"
                    onClick={() => {
                      setFamEditingId(null);
                      setFamName("");
                      setFamRelation("");
                      setFamPhone("");
                      setFamError("");
                      setFamFormOpen(true);
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#0c7c7b] text-white text-xs font-bold hover:bg-[#09595a] cursor-pointer sc-btn-primary"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{t("familyAddBtn", lang)}</span>
                  </button>
                )}
              </div>

              {familyList.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 sc-text-muted">
                    {t("familySelectMember", lang)} ({familyList.length}/{MAX_FAMILY_MEMBERS})
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {familyList.map((member) => {
                      const isSelected = activeFamily?.id === member.id;
                      return (
                        <div
                          key={member.id || member.phone}
                          className={`rounded-xl border px-3 py-2.5 flex items-center justify-between gap-2 transition-colors ${
                            isSelected
                              ? "border-[#0c7c7b] bg-teal-50/70 dark:bg-teal-950/40"
                              : "border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-950/40 sc-surface-muted"
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => member.id && setSelectedFamilyId(member.id)}
                            aria-pressed={isSelected}
                            className="flex-1 text-left min-w-0 cursor-pointer"
                          >
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="font-bold text-sm text-slate-900 dark:text-white truncate">
                                {member.name}
                              </span>
                              {member.relation && (
                                <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                                  ({member.relation})
                                </span>
                              )}
                            </div>
                            <span className="block text-xs font-mono text-slate-600 dark:text-slate-300 truncate">
                              {member.phone}
                            </span>
                          </button>

                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              aria-label={`${t("editBtn", lang)} ${member.name}`}
                              onClick={() => {
                                setFamEditingId(member.id || null);
                                setFamName(member.name);
                                setFamRelation(member.relation || "");
                                setFamPhone(member.phone);
                                setFamError("");
                                setFamFormOpen(true);
                              }}
                              className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              aria-label={`${t("familyRemoveBtn", lang)} ${member.name}`}
                              onClick={() => handleRemoveFamilyMember(member.id)}
                              className="p-1.5 rounded-lg border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 hover:bg-rose-100 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="flex flex-wrap gap-2.5">
                <a
                  href={buildWhatsAppShareUrl(activeFamily?.phone || "", shareSummaryText)}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    setCheckIns(
                      recordFamilyCheckIn({
                        result,
                        snippet: message || result.extracted_text || "",
                        lang,
                        familyName: activeFamily?.name,
                        channel: "whatsapp",
                        reviewId: activeRemoteId,
                        shareUrl: activeShareUrl,
                      })
                    )
                  }
                  className="sc-senior-target inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-bold hover:bg-emerald-700 transition-colors"
                >
                  <WhatsAppLogo variant="raw" className="w-4 h-4 shrink-0" />
                  <span>{t("familyWa", lang)}</span>
                </a>

                <a
                  href={buildSmsShareUrl(activeFamily?.phone || "", shareSummaryText)}
                  onClick={() =>
                    setCheckIns(
                      recordFamilyCheckIn({
                        result,
                        snippet: message || result.extracted_text || "",
                        lang,
                        familyName: activeFamily?.name,
                        channel: "sms",
                        reviewId: activeRemoteId,
                        shareUrl: activeShareUrl,
                      })
                    )
                  }
                  className="sc-senior-target inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-sky-600 text-white text-sm font-bold hover:bg-sky-700 transition-colors"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>{t("familySms", lang)}</span>
                </a>

                {activeFamily?.phone && (
                  <a
                    href={`tel:${activeFamily.phone.replace(/[^\d+]/g, "")}`}
                    className="sc-senior-target inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-600 text-white text-sm font-bold hover:bg-rose-700 transition-colors"
                  >
                    <PhoneCall className="w-4 h-4" />
                    <span>
                      {t("familyCall", lang)} {activeFamily.name || ""}
                    </span>
                  </a>
                )}

                {canNativeShare && (
                  <button
                    type="button"
                    onClick={async () => {
                      const remote = await ensureRemoteCaregiverLink();
                      const shareTextWithLink = buildScamShareText(
                        result,
                        message || qrPayload || apkMeta?.fileName || "",
                        lang,
                        activeFamily?.name,
                        remote.shareUrl || activeShareUrl
                      );
                      setCheckIns(
                        recordFamilyCheckIn({
                          result,
                          snippet: message || result.extracted_text || "",
                          lang,
                          familyName: activeFamily?.name,
                          channel: "share",
                          reviewId: remote.reviewId || activeRemoteId,
                          shareUrl: remote.shareUrl || activeShareUrl,
                        })
                      );
                      try {
                        await navigator.share({
                          title: "SilverClick Scam Check",
                          text: shareTextWithLink,
                        });
                      } catch {
                        // ignore user cancel
                      }
                    }}
                    className="sc-senior-target inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-semibold hover:bg-slate-50 cursor-pointer sc-surface"
                  >
                    <Share2 className="w-4 h-4 text-[#0c7c7b]" />
                    <span>{t("familyShareNative", lang)}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={async () => {
                    const remote = await ensureRemoteCaregiverLink();
                    const textWithLink = buildScamShareText(
                      result,
                      message || qrPayload || apkMeta?.fileName || "",
                      lang,
                      activeFamily?.name,
                      remote.shareUrl || activeShareUrl
                    );
                    setCheckIns(
                      recordFamilyCheckIn({
                        result,
                        snippet: message || result.extracted_text || "",
                        lang,
                        familyName: activeFamily?.name,
                        channel: "copy",
                        reviewId: remote.reviewId || activeRemoteId,
                        shareUrl: remote.shareUrl || activeShareUrl,
                      })
                    );
                    try {
                      await navigator.clipboard.writeText(textWithLink);
                      setCopiedSummary(true);
                      setTimeout(() => setCopiedSummary(false), 2000);
                    } catch {
                      // ignore clipboard unavailable
                    }
                  }}
                  className="sc-senior-target inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-semibold hover:bg-slate-50 cursor-pointer sc-surface"
                >
                  {copiedSummary ? (
                    <Check className="w-4 h-4 text-emerald-600" />
                  ) : (
                    <Copy className="w-4 h-4 text-slate-600 dark:text-slate-300" />
                  )}
                  <span>{copiedSummary ? t("familyCopied", lang) : t("familyCopy", lang)}</span>
                </button>

                <button
                  type="button"
                  disabled={creatingShareLink}
                  onClick={async () => {
                    const remote = await ensureRemoteCaregiverLink();
                    setCheckIns(
                      recordFamilyCheckIn({
                        result,
                        snippet: message || result.extracted_text || "",
                        lang,
                        familyName: activeFamily?.name,
                        channel: "manual",
                        reviewId: remote.reviewId || activeRemoteId,
                        shareUrl: remote.shareUrl || activeShareUrl,
                      })
                    );
                  }}
                  className="sc-senior-target inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-amber-300 dark:border-amber-700 bg-amber-50/70 dark:bg-amber-950/35 text-sm font-bold text-amber-950 dark:text-amber-100 hover:bg-amber-100 disabled:opacity-50 cursor-pointer"
                >
                  <Clock className="w-4 h-4 text-amber-700 dark:text-amber-300" />
                  <span>{t("familyLogBtn", lang)}</span>
                </button>
              </div>

              {activeShareUrl && (
                <div className="rounded-xl border border-teal-200 dark:border-teal-800 bg-teal-50/60 dark:bg-teal-950/30 p-3 flex flex-wrap items-center justify-between gap-2 text-xs sc-surface-muted">
                  <div className="min-w-0 flex-1">
                    <span className="block font-bold text-[#09595a] dark:text-teal-300">
                      {t("caregiverShareLinkLabel", lang)}
                    </span>
                    <input
                      type="text"
                      readOnly
                      aria-label={t("caregiverShareLinkLabel", lang)}
                      value={activeShareUrl}
                      onFocus={(e) => e.currentTarget.select()}
                      className="w-full bg-transparent font-mono text-xs text-slate-800 dark:text-slate-200 focus:outline-none truncate"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(activeShareUrl);
                        setCopiedRemoteUrl(true);
                        setTimeout(() => setCopiedRemoteUrl(false), 2000);
                      } catch {
                        // ignore clipboard errors
                      }
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#0c7c7b] text-white font-bold hover:bg-[#09595a] cursor-pointer shrink-0 sc-btn-primary"
                  >
                    {copiedRemoteUrl ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedRemoteUrl ? t("familyCopied", lang) : t("familyCopy", lang)}</span>
                  </button>
                </div>
              )}

              {famFormOpen && (
                <form
                  onSubmit={handleSaveFamily}
                  className="pt-3 border-t border-slate-200 dark:border-slate-700 space-y-2.5"
                >
                  <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 sc-text-muted">
                    {t("familyQuickSetup", lang)}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                    <input
                      value={famName}
                      onChange={(e) => {
                        setFamName(e.target.value);
                        if (famError) setFamError("");
                      }}
                      placeholder={t("familyNameL", lang)}
                      maxLength={50}
                      className="min-h-[42px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
                    />
                    <input
                      value={famRelation}
                      onChange={(e) => setFamRelation(e.target.value)}
                      placeholder={t("familyRelationL", lang)}
                      maxLength={30}
                      className="min-h-[42px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
                    />
                    <input
                      value={famPhone}
                      onChange={(e) => {
                        setFamPhone(e.target.value);
                        if (famError) setFamError("");
                      }}
                      placeholder={t("familyPhoneL", lang)}
                      maxLength={24}
                      className="min-h-[42px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
                    />
                    <div className="flex items-center gap-2">
                      <button
                        type="submit"
                        className="flex-1 min-h-[42px] px-4 py-2 rounded-xl bg-[#0c7c7b] text-white text-sm font-bold hover:bg-[#09595a] cursor-pointer sc-btn-primary"
                      >
                        {t("familySave", lang)}
                      </button>
                      {familyList.length > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            setFamFormOpen(false);
                            setFamEditingId(null);
                            setFamError("");
                          }}
                          className="min-h-[42px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold cursor-pointer sc-surface"
                        >
                          {t("cancelBtn", lang)}
                        </button>
                      )}
                    </div>
                  </div>
                  {famError && (
                    <p role="alert" className="text-xs font-bold text-rose-700 dark:text-rose-300">
                      {famError}
                    </p>
                  )}
                </form>
              )}

              {famSaved && (
                <p className="text-xs font-bold text-emerald-700 dark:text-emerald-300">
                  {t("familySaved", lang)}
                </p>
              )}
            </div>
          )}

          {reportOpen && (
            <form
              onSubmit={handleReportSubmit}
              className="mt-3 p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-3 sc-surface"
            >
              <label htmlFor="scam-feedback-text" className="block text-sm font-semibold text-slate-800 dark:text-slate-100">
                {t("scamFeedbackAsk", lang)}
              </label>
              <textarea
                id="scam-feedback-text"
                rows={2}
                maxLength={400}
                value={reportText}
                onChange={(e) => setReportText(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
              />
              <div className="flex items-center gap-3">
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#0c7c7b] text-white text-sm font-bold cursor-pointer sc-btn-primary"
                >
                  {t("submit", lang)}
                </button>
                {reportStatus && <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">{reportStatus}</span>}
              </div>
            </form>
          )}
        </motion.section>
      )}

      {/* Family & Caregiver Review Loop */}
      {checkIns.length > 0 && (
        <section
          aria-labelledby="family-loop-heading"
          className="rounded-3xl border border-amber-300 dark:border-amber-700 bg-amber-50/60 dark:bg-amber-950/25 p-5 sm:p-6 shadow-sm space-y-4 sc-surface"
        >
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h2
                id="family-loop-heading"
                className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2"
              >
                <Users className="w-5 h-5 text-[#0c7c7b] dark:text-teal-400 shrink-0" />
                <span>{t("familyLoopTitle", lang)}</span>
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-0.5 sc-text-muted">
                {t("familyLoopSub", lang)}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {checkIns.some((c) => Boolean(c.reviewId)) && (
                <button
                  type="button"
                  disabled={syncingCheckIns}
                  onClick={() => void handleRefreshCheckIns()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-teal-300 dark:border-teal-700 bg-white dark:bg-slate-800 text-xs font-bold text-[#09595a] dark:text-teal-300 hover:bg-teal-50 disabled:opacity-50 cursor-pointer sc-surface"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${syncingCheckIns ? "animate-spin" : ""}`} />
                  <span>{t("caregiverSyncRefresh", lang)}</span>
                </button>
              )}
              {checkIns.some((c) => c.decision !== "pending") && (
                <button
                  type="button"
                  onClick={() => setCheckIns(clearResolvedFamilyCheckIns())}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 cursor-pointer sc-surface"
                >
                  {t("familyClearResolved", lang)}
                </button>
              )}
            </div>
          </div>

          <div className="space-y-3">
            {checkIns.slice(0, 5).map((item) => {
              const isSafe = item.decision === "safe";
              const isBlock = item.decision === "block";
              const statusLabel = isSafe
                ? t("familyConfirmedSafe", lang)
                : isBlock
                ? t("familyBlockNow", lang)
                : t("familyPending", lang);
              return (
                <div
                  key={item.id}
                  className={`rounded-2xl border p-4 space-y-3 bg-white dark:bg-slate-900 sc-surface ${
                    isSafe
                      ? "border-emerald-300 dark:border-emerald-700"
                      : isBlock
                      ? "border-rose-300 dark:border-rose-700"
                      : "border-amber-200 dark:border-amber-800"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-extrabold border ${
                        isSafe
                          ? "bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-200 border-emerald-200 dark:border-emerald-800"
                          : isBlock
                          ? "bg-rose-50 dark:bg-rose-950/60 text-rose-800 dark:text-rose-200 border-rose-200 dark:border-rose-800"
                          : "bg-amber-50 dark:bg-amber-950/60 text-amber-900 dark:text-amber-200 border-amber-200 dark:border-amber-800"
                      }`}
                    >
                      {isSafe ? (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      ) : isBlock ? (
                        <ShieldAlert className="w-3.5 h-3.5" />
                      ) : (
                        <Clock className="w-3.5 h-3.5" />
                      )}
                      <span>{statusLabel}</span>
                    </span>
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 tabular-nums sc-text-muted">
                      {item.category} · {item.riskScore}/100
                    </span>
                  </div>

                  <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-100 break-words font-medium">
                    “{item.snippet}”
                  </p>

                  {item.caregiverNote && (
                    <p className="text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-800/80 px-3 py-2 rounded-lg sc-surface-muted">
                      {item.caregiverNote}
                    </p>
                  )}

                  {isBlock && (
                    <div className="rounded-xl border border-rose-200 dark:border-rose-800 bg-rose-50/75 dark:bg-rose-950/35 p-3 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-rose-900 dark:text-rose-100">
                      <span>{t("familyBlockGuidance", lang)}</span>
                      <a
                        href="tel:1930"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-600 text-white font-bold hover:bg-rose-700 shrink-0"
                      >
                        <PhoneCall className="w-3.5 h-3.5" />
                        <span>1930</span>
                      </a>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <input
                      type="text"
                      maxLength={120}
                      value={caregiverNotes[item.id] ?? item.caregiverNote ?? ""}
                      onChange={(e) =>
                        setCaregiverNotes((prev) => ({ ...prev, [item.id]: e.target.value }))
                      }
                      placeholder={t("familyNotePlaceholder", lang)}
                      className="flex-1 min-w-[180px] min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-slate-100"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setCheckIns(
                          updateFamilyCheckInDecision(item.id, "safe", caregiverNotes[item.id])
                        )
                      }
                      className="sc-senior-target inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{t("familyConfirmSafeBtn", lang)}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setCheckIns(
                          updateFamilyCheckInDecision(item.id, "block", caregiverNotes[item.id])
                        )
                      }
                      className="sc-senior-target inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold hover:bg-rose-700 cursor-pointer"
                    >
                      <ShieldAlert className="w-3.5 h-3.5" />
                      <span>{t("familyBlockNowBtn", lang)}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 sc-text-muted">{copy.disclaimer}</p>

      {/* Detailed Guide: How Common Scams Work */}
      <section
        aria-labelledby="scam-guide-heading"
        className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-7 shadow-sm space-y-5 sc-surface"
      >
        <div className="space-y-1.5">
          <h2
            id="scam-guide-heading"
            className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-slate-100 flex items-center gap-2.5"
          >
            <BookOpen className="w-6 h-6 text-[#0c7c7b] dark:text-teal-400 shrink-0" />
            <span>{t("scamGuideTitle", lang)}</span>
          </h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 sc-text-muted">
            {t("scamGuideSub", lang)}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {getScamGuideTopics(lang).map((topic) => {
            const isCritical = topic.severity === "critical";
            const severityLabel = isCritical
              ? copy.critical || topic.severity
              : copy.high || topic.severity;
            const speakText = [
              topic.title,
              `${t("scamGuideHowItWorks", lang)}: ${topic.description}`,
              `${t("scamGuideRedFlags", lang)}: ${topic.redFlags.join(". ")}`,
              `${t("scamGuideStaySafe", lang)}: ${topic.howToStaySafe.join(". ")}`,
            ].join(". ");

            return (
              <article
                key={topic.id}
                className="min-w-0 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-950/60 p-5 flex flex-col justify-between gap-4 sc-surface-muted"
              >
                <div className="space-y-3.5">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-slate-100 leading-snug">
                      {topic.title}
                    </h3>
                    <span
                      className={`shrink-0 px-2.5 py-0.5 rounded-lg text-xs font-extrabold border ${
                        isCritical
                          ? "bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800"
                          : "bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800"
                      }`}
                    >
                      {severityLabel}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <p className="text-xs font-extrabold uppercase tracking-wider text-[#0c7c7b] dark:text-teal-400">
                      {t("scamGuideHowItWorks", lang)}
                    </p>
                    <p className="text-sm sm:text-base text-slate-700 dark:text-slate-200 leading-relaxed sc-text-muted">
                      {topic.description}
                    </p>
                  </div>

                  <div className="rounded-xl border border-rose-200/80 dark:border-rose-900/70 bg-rose-50/60 dark:bg-rose-950/25 p-3.5 space-y-1.5">
                    <p className="text-xs font-extrabold uppercase tracking-wider text-rose-800 dark:text-rose-300 flex items-center gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                      <span>{t("scamGuideRedFlags", lang)}</span>
                    </p>
                    <ul className="list-disc pl-4 space-y-1 text-xs sm:text-sm text-rose-950 dark:text-rose-100">
                      {topic.redFlags.map((flag, idx) => (
                        <li key={idx}>{flag}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-xl border border-emerald-200/80 dark:border-emerald-900/70 bg-emerald-50/60 dark:bg-emerald-950/25 p-3.5 space-y-1.5">
                    <p className="text-xs font-extrabold uppercase tracking-wider text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                      <span>{t("scamGuideStaySafe", lang)}</span>
                    </p>
                    <ul className="list-disc pl-4 space-y-1 text-xs sm:text-sm text-emerald-950 dark:text-emerald-100">
                      {topic.howToStaySafe.map((safeTip, idx) => (
                        <li key={idx}>{safeTip}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-slate-200/80 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() =>
                      Speech.speak(speakText, {
                        allowAiVoice: readCachedConsent().voiceAiOptIn,
                      })
                    }
                    className="sc-senior-target inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer sc-surface"
                  >
                    <Volume2 className="w-4 h-4 text-[#0c7c7b] dark:text-teal-400" />
                    <span>{t("read", lang)}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setMessage(topic.samplePrompt);
                      document
                        .getElementById("scam-input")
                        ?.scrollIntoView({ behavior: "smooth", block: "center" });
                      document.getElementById("scam-input")?.focus();
                    }}
                    className="sc-senior-target inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0c7c7b] text-white text-xs sm:text-sm font-bold hover:bg-[#09595a] cursor-pointer sc-btn-primary"
                  >
                    <Search className="w-4 h-4" />
                    <span>{t("scamGuideTryBtn", lang)}</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Collapsible Verified Scam-Awareness Alerts */}
      <div className="pt-2">
        <button
          type="button"
          onClick={() => setShowAlerts((v) => !v)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-bold text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer sc-surface"
        >
          <ShieldAlert className="w-4 h-4 text-rose-600 dark:text-rose-400" />
          <span>{t("alertsTitle", lang)}</span>
          <ChevronDown
            className={`w-4 h-4 transition-transform ${showAlerts ? "rotate-180" : ""}`}
          />
        </button>

        {showAlerts && (
          <div className="mt-4">
            <ScamAlertsSection lang={lang} compact />
          </div>
        )}
      </div>
    </motion.div>
  );
};

function extractReasons(d: ScamResult, lang: Lang): string[] {
  const allCodes = [
    ...(d.codes || []),
    ...(d.urls || []).flatMap((u) => u.reason_codes || []),
  ];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const code of allCodes) {
    const text = REASON_CODES[lang]?.[code] || REASON_CODES.en[code] || "";
    if (text && !seen.has(text)) {
      seen.add(text);
      out.push(text);
    }
  }
  return out;
}
