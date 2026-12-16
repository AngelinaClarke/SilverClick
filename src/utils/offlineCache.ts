import type { Lang } from "../data/i18n";

const GOOGLE_FONTS_CSS_URL =
  "https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400..700;1,9..40,400..700&family=JetBrains+Mono:wght@500;700&family=Noto+Sans+Devanagari:wght@400;600;700&family=Noto+Sans+Kannada:wght@400;600;700&family=Noto+Sans+Tamil:wght@400;600;700&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap";

const OFFLINE_CACHE_NAME = "silverclick-offline-assets-v1";
const OFFLINE_PACK_STATUS_KEY = "sc_offline_pack_status";

export const OCR_TRAINEDDATA_CDN_BASE = "https://cdn.jsdelivr.net/npm/@tesseract.js-data";

export interface OfflinePackStatus {
  ready: boolean;
  languages: Lang[];
  fontsCached: number;
  ocrPacksCached: number;
  updatedAt: string | null;
}

export function langToTesseractCodes(langs: Lang[]): string[] {
  const set = new Set<string>(["eng"]);
  for (const lang of langs) {
    if (lang === "kn") set.add("kan");
    if (lang === "ta") set.add("tam");
    if (lang === "hi") set.add("hin");
  }
  return Array.from(set);
}

export function getOfflineFontAndOcrUrls(langs: Lang[] = ["en", "kn", "ta", "hi"]): {
  fontStylesheetUrl: string;
  ocrDataUrls: string[];
} {
  const codes = langToTesseractCodes(langs);
  return {
    fontStylesheetUrl: GOOGLE_FONTS_CSS_URL,
    ocrDataUrls: codes.map((c) => `${OCR_TRAINEDDATA_CDN_BASE}/${c}/4.0.0_best_int/${c}.traineddata.gz`),
  };
}

export function readOfflinePackStatus(): OfflinePackStatus {
  try {
    const raw = localStorage.getItem(OFFLINE_PACK_STATUS_KEY);
    if (!raw) {
      return { ready: false, languages: [], fontsCached: 0, ocrPacksCached: 0, updatedAt: null };
    }
    const parsed = JSON.parse(raw) as Partial<OfflinePackStatus>;
    return {
      ready: Boolean(parsed.ready),
      languages: Array.isArray(parsed.languages) ? (parsed.languages as Lang[]) : [],
      fontsCached: Number(parsed.fontsCached || 0),
      ocrPacksCached: Number(parsed.ocrPacksCached || 0),
      updatedAt: parsed.updatedAt || null,
    };
  } catch {
    return { ready: false, languages: [], fontsCached: 0, ocrPacksCached: 0, updatedAt: null };
  }
}

function saveOfflinePackStatus(status: OfflinePackStatus): OfflinePackStatus {
  try {
    localStorage.setItem(OFFLINE_PACK_STATUS_KEY, JSON.stringify(status));
  } catch {
    // ignore storage errors
  }
  return status;
}

async function fetchAndStoreInCache(cache: Cache | null, url: string): Promise<Response | null> {
  try {
    const res = await fetch(url, { mode: "cors", credentials: "omit" });
    if (!res.ok) return null;
    if (cache) {
      await cache.put(url, res.clone());
    }
    return res;
  } catch {
    return null;
  }
}

export async function prewarmOfflineRegionalPack(
  langs: Lang[] = ["en", "kn", "ta", "hi"]
): Promise<{ status: OfflinePackStatus; allSucceeded: boolean }> {
  const { fontStylesheetUrl, ocrDataUrls } = getOfflineFontAndOcrUrls(langs);
  const cache = typeof caches !== "undefined" ? await caches.open(OFFLINE_CACHE_NAME) : null;

  let fontsCached = 0;
  let ocrPacksCached = 0;
  let hadFailure = false;

  // 1. Cache Google Fonts stylesheet & extract woff2 font files for Kannada/Tamil/Hindi/Latin
  const cssRes = await fetchAndStoreInCache(cache, fontStylesheetUrl);
  if (cssRes) {
    fontsCached += 1;
    try {
      const cssText = await cssRes.text();
      const woffUrls = Array.from(
        new Set(cssText.match(/https:\/\/fonts\.gstatic\.com\/[^)'"\s]+\.woff2/gi) || [])
      ).slice(0, 24);
      const fontResults = await Promise.all(
        woffUrls.map((u) => fetchAndStoreInCache(cache, u))
      );
      fontsCached += fontResults.filter(Boolean).length;
    } catch {
      hadFailure = true;
    }
  } else {
    hadFailure = true;
  }

  // Ensure document fonts finish loading if running in browser
  if (typeof document !== "undefined" && document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // ignore
    }
  }

  // 2. Cache Tesseract.js traineddata.gz packs + worker/core scripts
  const coreUrls = [
    ...ocrDataUrls,
    "https://cdn.jsdelivr.net/npm/tesseract.js-core@7/tesseract-core-simd.wasm.js",
  ];
  const ocrResults = await Promise.all(coreUrls.map((u) => fetchAndStoreInCache(cache, u)));
  ocrPacksCached = ocrResults.filter(Boolean).length;
  if (ocrPacksCached === 0) {
    hadFailure = true;
  }

  const nextStatus: OfflinePackStatus = {
    ready: fontsCached > 0 && ocrPacksCached > 0,
    languages: langs,
    fontsCached,
    ocrPacksCached,
    updatedAt: new Date().toISOString(),
  };

  saveOfflinePackStatus(nextStatus);
  return { status: nextStatus, allSucceeded: !hadFailure && nextStatus.ready };
}
