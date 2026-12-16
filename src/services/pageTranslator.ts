import { translateBatch } from "./api";

export interface PageTranslationSnapshot {
  targetCode: string | null;
  translating: boolean;
  error: string;
}

type Listener = (snap: PageTranslationSnapshot) => void;

const CACHE_STORAGE_KEY = "sc_page_tr_v1";
const MAX_CACHE_PER_LANG = 500;
const BATCH_SIZE = 45;
const EXCLUDED_TAGS = new Set(["SCRIPT", "STYLE", "NOSCRIPT", "TEXTAREA", "CODE", "PRE", "SVG", "INPUT"]);
const TRANSLATABLE_ATTRS = ["placeholder", "aria-label", "title"] as const;
const RTL_BASES = new Set(["ar", "ur", "he", "fa"]);

function isNonTranslatableText(str: string): boolean {
  const s = str.trim();
  if (!s) return true;
  if (s.length <= 1 && !/[a-zA-Z\u00C0-\u024F]/.test(s)) return true;
  // Skip pure numbers, percentages, phone numbers, punctuation, emojis
  if (/^[\d\s.,:%+\-₹$€£/()·•|#@!?]+$/.test(s)) return true;
  if (/^[\p{Emoji}\p{Symbol}\p{Punctuation}\s\d]+$/u.test(s)) return true;
  if (/^SilverClick$/i.test(s)) return true;
  if (/^\d+\s*px$/i.test(s)) return true;
  return false;
}

function splitWhitespace(raw: string): { lead: string; core: string; trail: string } {
  const match = raw.match(/^(\s*)([\s\S]*?)(\s*)$/);
  if (!match) return { lead: "", core: raw, trail: "" };
  return { lead: match[1] || "", core: match[2] || "", trail: match[3] || "" };
}

class PageTranslatorManager {
  private targetCode: string | null = null;
  private translating = false;
  private error = "";
  private listeners = new Set<Listener>();

  private origText = new WeakMap<Text, string>();
  private appliedText = new WeakMap<Text, string>();
  private trackedTextNodes = new Set<Text>();

  private origAttrs = new WeakMap<Element, Record<string, string>>();
  private appliedAttrs = new WeakMap<Element, Record<string, string>>();
  private trackedElements = new Set<Element>();

  private cache = new Map<string, Map<string, string>>();
  private inflight = new Set<string>();
  private observer: MutationObserver | null = null;
  private debounceTimer: number | null = null;
  private isApplying = false;
  private version = 0;

  constructor() {
    this.loadPersistedCache();
  }

  subscribe(fn: Listener): () => void {
    this.listeners.add(fn);
    fn(this.getSnapshot());
    return () => {
      this.listeners.delete(fn);
    };
  }

  getSnapshot(): PageTranslationSnapshot {
    return {
      targetCode: this.targetCode,
      translating: this.translating,
      error: this.error,
    };
  }

  private emit() {
    const snap = this.getSnapshot();
    this.listeners.forEach((fn) => fn(snap));
  }

  private loadPersistedCache() {
    if (typeof window === "undefined") return;
    try {
      const raw = localStorage.getItem(CACHE_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as Record<string, Record<string, string>>;
      for (const [langKey, entries] of Object.entries(parsed)) {
        if (entries && typeof entries === "object") {
          this.cache.set(langKey, new Map(Object.entries(entries)));
        }
      }
    } catch {
      // ignore corrupt cache
    }
  }

  private persistCache() {
    if (typeof window === "undefined") return;
    try {
      const out: Record<string, Record<string, string>> = {};
      for (const [langKey, map] of this.cache.entries()) {
        const entries = Array.from(map.entries()).slice(-MAX_CACHE_PER_LANG);
        if (entries.length > 0) {
          out[langKey] = Object.fromEntries(entries);
        }
      }
      localStorage.setItem(CACHE_STORAGE_KEY, JSON.stringify(out));
    } catch {
      // ignore quota errors
    }
  }

  private getLangCache(langKey: string): Map<string, string> {
    let map = this.cache.get(langKey);
    if (!map) {
      map = new Map<string, string>();
      this.cache.set(langKey, map);
    }
    return map;
  }

  getCachedPhrase(targetCode: string, coreText: string): string | undefined {
    const langKey = targetCode.split(/[-_]/)[0].toLowerCase();
    return this.cache.get(langKey)?.get(coreText.trim());
  }

  setTargetLanguage(code: string | null, fallbackUiLang = "en") {
    const normalized = code && code !== "auto" ? code.trim() : null;
    if (normalized === this.targetCode && !this.error) {
      return;
    }

    this.version++;
    if (this.debounceTimer !== null) {
      window.clearTimeout(this.debounceTimer);
      this.debounceTimer = null;
    }

    if (!normalized) {
      this.targetCode = null;
      this.translating = false;
      this.error = "";
      this.stopObserving();
      this.restoreAllOriginals();
      if (typeof document !== "undefined") {
        document.documentElement.lang = fallbackUiLang;
        document.documentElement.dir = "ltr";
      }
      this.emit();
      return;
    }

    this.targetCode = normalized;
    this.error = "";
    const base = normalized.split(/[-_]/)[0].toLowerCase();
    if (typeof document !== "undefined") {
      document.documentElement.lang = normalized;
      document.documentElement.dir = RTL_BASES.has(base) ? "rtl" : "ltr";
    }
    this.emit();
    this.startObserving();
    this.scheduleScan(10);
  }

  private isExcludedElement(el: Element | null): boolean {
    let cur: Element | null = el;
    while (cur) {
      if (EXCLUDED_TAGS.has(cur.tagName)) return true;
      if (cur.getAttribute("data-no-translate") === "true" || cur.classList.contains("notranslate")) {
        return true;
      }
      cur = cur.parentElement;
    }
    return false;
  }

  private startObserving() {
    if (typeof document === "undefined" || this.observer) return;
    this.observer = new MutationObserver((mutations) => {
      if (this.isApplying || !this.targetCode) return;
      let relevant = false;
      for (const m of mutations) {
        if (m.type === "childList" && m.addedNodes.length > 0) {
          relevant = true;
          break;
        }
        if (m.type === "characterData") {
          const tNode = m.target as Text;
          if (this.appliedText.get(tNode) !== tNode.nodeValue) {
            relevant = true;
            break;
          }
        }
        if (m.type === "attributes" && m.attributeName) {
          const el = m.target as Element;
          const prevApplied = this.appliedAttrs.get(el)?.[m.attributeName];
          if (prevApplied !== el.getAttribute(m.attributeName)) {
            relevant = true;
            break;
          }
        }
      }
      if (relevant) {
        this.scheduleScan(60);
      }
    });
    this.observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: [...TRANSLATABLE_ATTRS],
    });
  }

  private stopObserving() {
    if (this.observer) {
      this.observer.disconnect();
      this.observer = null;
    }
  }

  private restoreAllOriginals() {
    if (typeof document === "undefined") return;
    this.isApplying = true;
    try {
      for (const node of this.trackedTextNodes) {
        if (!node.isConnected) {
          this.trackedTextNodes.delete(node);
          continue;
        }
        const orig = this.origText.get(node);
        const applied = this.appliedText.get(node);
        if (orig !== undefined && applied !== undefined && node.nodeValue === applied) {
          node.nodeValue = orig;
        }
        this.appliedText.delete(node);
        this.origText.delete(node);
      }
      this.trackedTextNodes.clear();

      for (const el of this.trackedElements) {
        if (!el.isConnected) {
          this.trackedElements.delete(el);
          continue;
        }
        const origMap = this.origAttrs.get(el);
        const appliedMap = this.appliedAttrs.get(el);
        if (origMap && appliedMap) {
          for (const attr of TRANSLATABLE_ATTRS) {
            if (origMap[attr] !== undefined && el.getAttribute(attr) === appliedMap[attr]) {
              el.setAttribute(attr, origMap[attr]);
            }
          }
        }
        this.appliedAttrs.delete(el);
        this.origAttrs.delete(el);
      }
      this.trackedElements.clear();
    } finally {
      this.isApplying = false;
    }
  }

  private scheduleScan(delayMs = 50) {
    if (typeof window === "undefined") return;
    if (this.debounceTimer !== null) {
      window.clearTimeout(this.debounceTimer);
    }
    this.debounceTimer = window.setTimeout(() => {
      this.debounceTimer = null;
      void this.scanAndTranslate();
    }, delayMs);
  }

  private collectDomTargets(targetBase: string): string[] {
    if (typeof document === "undefined" || !document.body) return [];
    const missingSet = new Set<string>();
    const langCache = this.getLangCache(targetBase);

    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    this.isApplying = true;
    try {
      let curNode = walker.nextNode();
      while (curNode) {
        const tNode = curNode as Text;
        curNode = walker.nextNode();
        if (!tNode.parentElement || this.isExcludedElement(tNode.parentElement)) continue;

        const currentVal = tNode.nodeValue || "";
        const recordedOrig = this.origText.get(tNode);
        const recordedApplied = this.appliedText.get(tNode);

        let orig = recordedOrig;
        if (orig === undefined || (recordedApplied !== undefined && currentVal !== recordedApplied && currentVal !== orig)) {
          orig = currentVal;
          this.origText.set(tNode, orig);
          this.appliedText.delete(tNode);
          this.trackedTextNodes.add(tNode);
        }

        if (isNonTranslatableText(orig)) continue;
        const { lead, core, trail } = splitWhitespace(orig);
        if (!core || isNonTranslatableText(core)) continue;

        const cached = langCache.get(core);
        if (cached) {
          const nextVal = `${lead}${cached}${trail}`;
          if (tNode.nodeValue !== nextVal) {
            tNode.nodeValue = nextVal;
          }
          this.appliedText.set(tNode, nextVal);
          this.trackedTextNodes.add(tNode);
        } else {
          missingSet.add(core);
        }
      }

      const elements = document.body.querySelectorAll<HTMLElement>(
        "[placeholder], [aria-label], [title]"
      );
      for (const el of elements) {
        if (this.isExcludedElement(el)) continue;
        let origMap = this.origAttrs.get(el);
        let appliedMap = this.appliedAttrs.get(el);
        if (!origMap) {
          origMap = {};
          this.origAttrs.set(el, origMap);
        }
        if (!appliedMap) {
          appliedMap = {};
          this.appliedAttrs.set(el, appliedMap);
        }

        for (const attr of TRANSLATABLE_ATTRS) {
          const val = el.getAttribute(attr);
          if (!val) continue;
          if (origMap[attr] === undefined || (appliedMap[attr] !== undefined && val !== appliedMap[attr] && val !== origMap[attr])) {
            origMap[attr] = val;
            delete appliedMap[attr];
          }
          const origAttr = origMap[attr];
          if (isNonTranslatableText(origAttr)) continue;
          const core = origAttr.trim();
          const cached = langCache.get(core);
          if (cached) {
            if (el.getAttribute(attr) !== cached) {
              el.setAttribute(attr, cached);
            }
            appliedMap[attr] = cached;
            this.trackedElements.add(el);
          } else {
            missingSet.add(core);
          }
        }
      }
    } finally {
      this.isApplying = false;
    }

    return Array.from(missingSet);
  }

  private async scanAndTranslate() {
    const activeCode = this.targetCode;
    if (!activeCode) return;
    const myVersion = this.version;
    const targetBase = activeCode.split(/[-_]/)[0].toLowerCase();

    const missing = this.collectDomTargets(targetBase).filter(
      (s) => !this.inflight.has(`${targetBase}:${s}`)
    );
    if (missing.length === 0) {
      if (this.translating) {
        this.translating = false;
        this.emit();
      }
      return;
    }

    this.translating = true;
    this.error = "";
    this.emit();

    const chunks: string[][] = [];
    for (let i = 0; i < missing.length; i += BATCH_SIZE) {
      const slice = missing.slice(i, i + BATCH_SIZE);
      slice.forEach((s) => this.inflight.add(`${targetBase}:${s}`));
      chunks.push(slice);
    }

    let encounteredError = "";
    try {
      // Run up to 2 chunks at a time for fast full-page translation without overwhelming server
      for (let i = 0; i < chunks.length; i += 2) {
        if (myVersion !== this.version) return;
        const pair = chunks.slice(i, i + 2);
        await Promise.all(
          pair.map(async (chunk) => {
            try {
              const translated = await translateBatch(chunk, "en", activeCode);
              const langCache = this.getLangCache(targetBase);
              const latinLangs = new Set(["en", "es", "fr", "de", "pt"]);
              const isAsciiOnly = (val: string) => !/[^\x00-\x7F]/.test(val);
              chunk.forEach((orig, idx) => {
                const out = String(translated[idx] || "").trim();
                if (!out) return;
                if (out === orig && isAsciiOnly(orig) && !latinLangs.has(targetBase)) {
                  return;
                }
                langCache.set(orig, out);
              });
              if (myVersion === this.version) {
                this.collectDomTargets(targetBase);
              }
            } catch (err) {
              encounteredError = err instanceof Error ? err.message : "Translation failed";
            } finally {
              chunk.forEach((s) => this.inflight.delete(`${targetBase}:${s}`));
            }
          })
        );
      }
      this.persistCache();
    } finally {
      chunks.flat().forEach((s) => this.inflight.delete(`${targetBase}:${s}`));
      if (myVersion === this.version) {
        this.translating = false;
        if (encounteredError) {
          this.error = encounteredError;
        }
        this.emit();
      }
    }
  }
}

export const PageTranslator = new PageTranslatorManager();
