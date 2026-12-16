"""URL and message risk screening for SilverClick.

Never fetches or opens submitted URLs. Optional direct reputation lookups send only the
extracted URL to configured providers; the OpenPhish community feed is downloaded and matched locally.
"""
import ipaddress
import json
import os
import re
import urllib.parse
import urllib.request
import threading
import time
from datetime import datetime, timezone
from concurrent.futures import ThreadPoolExecutor, wait

_TLD = r"(?:[a-z]{2,24})"
URL_RE = re.compile(r"(?i)(?:\b(?:https?://|www\.)[^\s<>\"']{4,500}|(?<![@\w.])\b(?:[a-z0-9-]+\.)+" + _TLD + r"\b(?:/[^\s<>\"']*)?)")
# Bare "names" ending like these are almost always files or abbreviations, not websites.
NOT_TLDS = {"jpg", "jpeg", "png", "gif", "webp", "bmp", "svg", "heic", "pdf", "doc", "docx", "xls", "xlsx", "ppt",
            "pptx", "txt", "csv", "mp3", "mp4", "mkv", "avi", "wav", "rar", "py", "js", "html", "css",
            "json", "exe", "e", "g", "i", "eg", "ie", "etc", "vs", "no", "mr", "mrs", "dr", "st"}
SHORTENERS = {"bit.ly", "tinyurl.com", "t.co", "goo.gl", "is.gd", "cutt.ly", "rb.gy", "ow.ly", "rebrand.ly"}
RISKY_TLDS = {"zip", "mov", "click", "top", "xyz", "work", "support", "loan", "country", "gq", "tk"}
SENSITIVE_BRANDS = ("sbi", "hdfc", "icici", "axis", "kotak", "paytm", "phonepe", "googlepay", "gpay", "amazon", "aadhaar", "uidai")


def extract_urls(text):
    found = []
    for raw in URL_RE.findall(text or ""):
        raw = raw.rstrip(".,;:!?)]}\"")
        candidate = raw if raw.lower().startswith(("http://", "https://")) else "https://" + raw
        try:
            p = urllib.parse.urlsplit(candidate)
            bare = not raw.lower().startswith(("http://", "https://", "www."))
            if bare and (p.hostname or "").rsplit(".", 1)[-1].lower() in NOT_TLDS:
                continue
            if p.hostname and p.scheme in ("http", "https"):
                found.append(urllib.parse.urlunsplit((p.scheme, p.netloc, p.path or "/", p.query, "")))
        except ValueError:
            continue
    return list(dict.fromkeys(found))[:5]


def inspect_url(url):
    reasons, reason_codes, score = [], [], 0
    try:
        p = urllib.parse.urlsplit(url)
        host = (p.hostname or "").lower().rstrip(".")
        if not host:
            return {"url": url, "host": "", "score": 30, "reasons": ["The link could not be parsed reliably."], "signals": ["invalid_url"]}
        try:
            ipaddress.ip_address(host)
            score += 30; reason_codes.append("ip"); reasons.append("The link uses a raw IP address instead of a normal domain.")
        except ValueError:
            pass
        if p.username or p.password:
            score += 35; reason_codes.append("userinfo"); reasons.append("The link contains user-information before the domain, a common deception technique.")
        if host.startswith("xn--") or ".xn--" in host:
            score += 30; reason_codes.append("punycode"); reasons.append("The domain uses internationalized/punycode characters that can imitate other names.")
        if host in SHORTENERS:
            score += 18; reason_codes.append("shortener"); reasons.append("The link uses a URL-shortening service, which hides the final destination.")
        labels = host.split(".")
        tld = labels[-1] if len(labels) > 1 else ""
        if tld in RISKY_TLDS:
            score += 12; reason_codes.append("risky_tld"); reasons.append("The domain uses a top-level ending often seen in low-trust campaigns; this alone does not prove fraud.")
        if len(labels) >= 5:
            score += 10; reason_codes.append("subdomains"); reasons.append("The domain has an unusually large number of subdomains.")
        if len(host) > 45:
            score += 8; reason_codes.append("long_domain"); reasons.append("The domain name is unusually long.")
        path_query = (p.path + "?" + p.query).lower()
        if any(x in path_query for x in ("login", "verify", "kyc", "otp", "password", "wallet", "refund", "payment")):
            score += 12; reason_codes.append("sensitive_path"); reasons.append("The link path contains sign-in, identity or payment-related wording.")
        # Brand name in a non-matching domain can be an impersonation clue.
        for brand in SENSITIVE_BRANDS:
            if brand in host and not (host == brand + ".com" or host.endswith("." + brand + ".com") or host == brand + ".in" or host.endswith("." + brand + ".in")):
                score += 20; reason_codes.append("brand_mismatch"); reasons.append("The domain contains a financial/service brand name but is not an obvious official domain.")
                break
        if p.scheme != "https":
            score += 8; reason_codes.append("no_https"); reasons.append("The link does not use HTTPS encryption.")
        return {"url": url, "host": host, "score": min(score, 100), "reasons": reasons, "reason_codes": reason_codes, "signals": []}
    except Exception:
        return {"url": url, "host": "", "score": 25, "reasons": ["The link could not be inspected completely."], "signals": ["parse_error"]}


def _post_json(url, payload, headers=None, timeout=4):
    data = json.dumps(payload).encode("utf-8")
    req = urllib.request.Request(url, data=data, headers={"Content-Type": "application/json", **(headers or {})}, method="POST")
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return json.loads(r.read().decode("utf-8"))


def _google_lookup(url, api_key):
    data = _post_json("https://safebrowsing.googleapis.com/v4/threatMatches:find?key=" + urllib.parse.quote(api_key), {
        "client": {"clientId": "silverclick", "clientVersion": "1.3"},
        "threatInfo": {"threatTypes": ["MALWARE", "SOCIAL_ENGINEERING", "UNWANTED_SOFTWARE", "POTENTIALLY_HARMFUL_APPLICATION"],
                       "platformTypes": ["ANY_PLATFORM"], "threatEntryTypes": ["URL"], "threatEntries": [{"url": url}]}
    }, timeout=5)
    return [{"provider": "Google Safe Browsing", "threat": x.get("threatType", "listed")} for x in data.get("matches", [])]


def _urlhaus_lookup(url, api_key):
    body = urllib.parse.urlencode({"url": url}).encode()
    req = urllib.request.Request("https://urlhaus-api.abuse.ch/v1/url/", data=body,
                                 headers={"Auth-Key": api_key, "Content-Type": "application/x-www-form-urlencoded"})
    with urllib.request.urlopen(req, timeout=5) as response:
        data = json.loads(response.read().decode("utf-8"))
    if data.get("query_status") == "ok":
        return [{"provider": "URLhaus", "threat": "malware distribution URL", "status": data.get("url_status", "unknown")}]
    return []


def reputation_lookup(url):
    """Run enabled direct lookups and a local match against the public phishing feed."""
    jobs = {}
    gsb_key = os.environ.get("GOOGLE_SAFE_BROWSING_API_KEY", "").strip()
    abuse_key = os.environ.get("URLHAUS_AUTH_KEY", "").strip()
    if gsb_key:
        jobs["Google Safe Browsing"] = _PROVIDER_POOL.submit(_google_lookup, url, gsb_key)
    if abuse_key:
        jobs["URLhaus"] = _PROVIDER_POOL.submit(_urlhaus_lookup, url, abuse_key)
    if os.environ.get("OPENPHISH_ENABLED", "1") != "0":
        jobs["OpenPhish community feed"] = _PROVIDER_POOL.submit(_openphish_feed_lookup, url)

    checked, findings, errors = [], [], []
    done, pending = wait(list(jobs.values()), timeout=6.0)
    for provider, future in jobs.items():
        if future in pending:
            future.cancel()
            errors.append(provider + " lookup timed out")
            continue
        try:
            result = future.result()
            if provider == "OpenPhish community feed":
                checked.extend(result.get("checked", []))
                findings.extend(result.get("findings", []))
                errors.extend(result.get("errors", []))
            else:
                checked.append(provider)
                findings.extend(result)
        except Exception:
            errors.append(provider + " lookup unavailable")
    feed_updated = None
    if os.environ.get("OPENPHISH_ENABLED", "1") != "0":
        feed_updated = _FEED_CACHE.get("fetched_iso")
    return {"checked": list(dict.fromkeys(checked)), "findings": findings, "errors": errors,
            "feed_updated": feed_updated,
            # A negative feed result is never represented as proof that a URL is safe.
            "verified_clean": False}


_PROVIDER_POOL = ThreadPoolExecutor(max_workers=12, thread_name_prefix="threat-provider")
_CACHE = {}
_CACHE_LOCK = threading.Lock()
CACHE_TTL = 60
LOOKUP_BUDGET = 7.0
_FEED_URL = os.environ.get("OPENPHISH_FEED_URL", "https://openphish.com/feed.txt").strip()
_FEED_TTL = max(3600, int(os.environ.get("OPENPHISH_CACHE_SECONDS", "43200")))
_FEED_LOCK = threading.Lock()
_FEED_CACHE = {"fetched_at": 0.0, "fetched_iso": None, "urls": set(), "error": ""}


def _normalise_url(value):
    try:
        p = urllib.parse.urlsplit(value.strip())
        host = (p.hostname or "").lower().rstrip(".")
        if not host:
            return ""
        path = p.path.rstrip("/") or "/"
        return host + path + (("?" + p.query) if p.query else "")
    except Exception:
        return ""


def _openphish_feed_lookup(url):
    """Check a submitted URL against OpenPhish's public community feed.

    The feed is fetched from a fixed provider URL (never from the submitted URL),
    cached briefly, and contains indicators only—not a guarantee of safety.
    """
    now = time.monotonic()
    with _FEED_LOCK:
        fresh = now - _FEED_CACHE["fetched_at"] < _FEED_TTL
        if not fresh:
            try:
                req = urllib.request.Request(_FEED_URL, headers={"User-Agent": "SilverClick/1.3 security-check"})
                with urllib.request.urlopen(req, timeout=5) as response:
                    raw = response.read(2_000_000).decode("utf-8", "replace")
                entries = {_normalise_url(line) for line in raw.splitlines() if line.strip().startswith(("http://", "https://"))}
                entries.discard("")
                _FEED_CACHE.update(fetched_at=now, fetched_iso=datetime.now(timezone.utc).isoformat(), urls=entries, error="")
            except Exception:
                _FEED_CACHE.update(fetched_at=now, fetched_iso=None, urls=set(), error="OpenPhish live feed unavailable")
        key = _normalise_url(url)
        host = urllib.parse.urlsplit(url).hostname or ""
        hit = key in _FEED_CACHE["urls"] or any(x.startswith(host.lower().rstrip(".") + "/") for x in _FEED_CACHE["urls"])
        error = _FEED_CACHE["error"]
        feed_updated = _FEED_CACHE["fetched_iso"]
    return {"checked": ["OpenPhish community feed"] if not error else [],
            "findings": ([{"provider": "OpenPhish community feed", "threat": "phishing URL listed"}] if hit else []),
            "errors": [error] if error else [], "feed_updated": feed_updated,
            "verified_clean": False}
     # seconds for all lookups of one message together
_POOL = ThreadPoolExecutor(max_workers=8, thread_name_prefix="rep")


def _cached_lookup(url):
    now = time.monotonic()
    with _CACHE_LOCK:
        hit = _CACHE.get(url)
        if hit and now - hit[0] < CACHE_TTL:
            return hit[1]
    rep = reputation_lookup(url)
    if not rep["errors"]:                      # never cache incomplete results
        with _CACHE_LOCK:
            if len(_CACHE) > 500:
                _CACHE.clear()
            _CACHE[url] = (time.monotonic(), rep)
    return rep



def inspect_phone_numbers(text):
    """Flag Indian mobile numbers only when paired with scam/support context.

    This is a pattern warning, not a live subscriber or ownership lookup.
    """
    context = (text or "").lower()
    terms = ("customer care", "bank officer", "helpline", "refund", "kyc", "account blocked", "payment support", "call this number", "whatsapp support")
    if not any(term in context for term in terms):
        return []
    matches = re.findall(r"(?<!\d)(?:\+91[\s-]?)?([6-9]\d{9})(?!\d)", text or "")
    return [{"masked": "******" + number[-4:], "score": 35,
             "reason": "A mobile number is presented as a bank, customer-care or refund contact. Verify it independently using the organisation's official website or app."}
            for number in list(dict.fromkeys(matches))[:3]]


def scan_text(text):
    urls = extract_urls(text)
    locals_ = [inspect_url(u) for u in urls]
    futures = [_POOL.submit(_cached_lookup, u) for u in urls]
    wait(futures, timeout=LOOKUP_BUDGET)
    results = []
    for local, fut in zip(locals_, futures):
        if fut.done() and not fut.exception():
            rep = fut.result()
        else:
            fut.cancel()
            rep = {"checked": [], "findings": [], "errors": ["Reputation lookup timed out"], "verified_clean": False}
        local["reputation"] = rep
        if rep["findings"]:
            local.setdefault("reason_codes", []).append("reputation_hit")
        elif not rep["checked"]:
            local.setdefault("reason_codes", []).append("not_verified")
        if rep["findings"]:
            local["score"] = 100
            local["reasons"].append("The URL appears in a configured threat-intelligence source: " + ", ".join(x["provider"] for x in rep["findings"]) + ".")
        results.append(local)
    return results
