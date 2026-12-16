# SilverClick backend: Flask server, scam-message ML model and helper chatbot
import os, sqlite3, secrets, json, re, threading
from contextlib import contextmanager
from urllib.parse import urlsplit
from dotenv import load_dotenv
load_dotenv(os.path.join(os.path.dirname(__file__), ".env"))
from werkzeug.security import generate_password_hash, check_password_hash
from flask import Flask, request, jsonify, send_from_directory, Response, session
from werkzeug.middleware.proxy_fix import ProxyFix
import hf_services as hf
import ollama_client as ollama
import scam_intel
import sarvam_tts
import ratelimit
from rules import match_rules, WEIGHTS as RULE_WEIGHTS
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline

FRONTEND = os.path.join(os.path.dirname(__file__), "..", "frontend")
app = Flask(__name__, static_folder=FRONTEND, static_url_path="")
APP_ENV = os.environ.get("APP_ENV", "development").lower()
if APP_ENV == "production":
    # Trust one proxy hop (Caddy) so client IP, host and HTTPS scheme are handled correctly.
    app.wsgi_app = ProxyFix(app.wsgi_app, x_for=1, x_proto=1, x_host=1)
# Same-origin deployment is the default: the frontend and API are served together.
# Public deployments MUST provide a strong secret and HTTPS.
_secret = os.environ.get("SILVERCLICK_SECRET")
if APP_ENV == "production" and (not _secret or len(_secret) < 32):
    raise RuntimeError("Set SILVERCLICK_SECRET to a random value of at least 32 characters.")
app.secret_key = _secret or secrets.token_urlsafe(48)
app.config["MAX_CONTENT_LENGTH"] = 32 * 1024
app.config.update(
    SESSION_COOKIE_HTTPONLY=True,
    SESSION_COOKIE_SAMESITE="Lax",
    SESSION_COOKIE_SECURE=(APP_ENV == "production" or os.environ.get("COOKIE_SECURE", "0") == "1"),
    PERMANENT_SESSION_LIFETIME=60 * 60 * 8,
)

# ---------- ML: bundled scam-message classifier ----------
# model.pkl is trained by train_model.py from the documented real + synthetic datasets.
# A tiny fallback model is used only if the bundled model file is missing.
SCAM = [
 "Congratulations! You won Rs 50000. Click this link and enter bank details to claim",
 "Your account will be blocked today. Share your OTP immediately",
 "Dear customer your KYC expired. Click link to update or account suspended",
 "You have won a free iPhone. Claim now, limited time",
 "Urgent: your electricity will be cut tonight. Call this number and pay now",
 "Send your ATM PIN to verify your bank account and receive a refund",
 "Lottery winner! Pay processing fee to receive your prize money",
 "Your parcel is held. Pay customs fee at this link right now",
]
SAFE = [
 "Hi, are we meeting for lunch tomorrow?",
 "Your OTP for login is 4821. Do not share it with anyone.",
 "Reminder: doctor appointment on Monday at 10 am",
 "Happy birthday! Wishing you a wonderful year",
 "Your bill of Rs 450 has been paid successfully. Thank you",
 "Please call me when you reach home",
 "The family dinner is at 8 pm on Sunday",
 "Your bank statement for this month is available in the official app",
]
MODEL_PATH = os.path.join(os.path.dirname(__file__), "model.pkl")
if os.path.exists(MODEL_PATH):
    import joblib
    model = joblib.load(MODEL_PATH)      # trained by train_model.py on a real dataset
    print("Loaded trained model.pkl")
else:
    model = make_pipeline(TfidfVectorizer(ngram_range=(1, 2), lowercase=True), LogisticRegression())
    model.fit(SCAM + SAFE, [1] * len(SCAM) + [0] * len(SAFE))
    print("Using small demo model. Run train_model.py for the real one.")

# ---------- Same-origin check, rate limiting, concurrency cap ----------
# Per-minute limits per client IP; override with RATELIMIT_<GROUP> or disable with RATELIMIT_ENABLED=0.
# The limiter is process-local (see ratelimit.py).
LIMITER = ratelimit.RateLimiter()
ROUTE_LIMITS = {"/api/chat": ("chat", 6), "/api/translate": ("translate", 10), "/api/tts": ("tts", 10),
                "/api/scam": ("scam", 20), "/api/login": ("auth", 8), "/api/register": ("auth", 8),
                "/api/feedback": ("feedback", 5), "/api/account/delete": ("auth", 8)}
OLLAMA_SLOTS = threading.BoundedSemaphore(max(1, int(os.environ.get("OLLAMA_CONCURRENCY", "2"))))

@contextmanager
def ollama_slot():
    """Allow only a few simultaneous model calls; others get a quick 'busy' answer."""
    if not OLLAMA_SLOTS.acquire(timeout=1.0):
        raise BusyError()
    try:
        yield
    finally:
        OLLAMA_SLOTS.release()

class BusyError(Exception):
    pass

@app.before_request
def protect_requests():
    if request.method in ("POST", "PUT", "PATCH", "DELETE"):
        origin = request.headers.get("Origin") or request.headers.get("Referer")
        if origin:
            try:
                host = urlsplit(origin).netloc.lower()
            except ValueError:
                host = ""
            if host != request.host.lower():
                return jsonify(error="Cross-site requests are not allowed."), 403
        expected = session.get("_csrf_token")
        supplied = request.headers.get("X-CSRF-Token", "")
        if not expected or not secrets.compare_digest(str(expected), str(supplied)):
            return jsonify(error="Your security token expired. Refresh the page and try again."), 403
        route = ROUTE_LIMITS.get(request.path)
        if route and ratelimit.enabled():
            group, default = route
            ok, retry = LIMITER.check((request.remote_addr or "?", group), ratelimit.limit_for(group, default))
            if not ok:
                resp = jsonify(error="Too many requests. Please wait a little and try again.", retry_after=retry)
                resp.status_code = 429
                resp.headers["Retry-After"] = str(retry)
                return resp

CSP = ("default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; "
       "media-src 'self' blob: data:; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'")

@app.after_request
def add_security_headers(response):
    h = response.headers
    h.setdefault("X-Content-Type-Options", "nosniff")
    h.setdefault("Referrer-Policy", "strict-origin-when-cross-origin")
    h.setdefault("X-Frame-Options", "DENY")
    h.setdefault("Content-Security-Policy", CSP)
    h.setdefault("Permissions-Policy", "microphone=(self), camera=(), geolocation=()")
    path = request.path
    if path.startswith("/api/"):
        h.setdefault("Cache-Control", "no-store")
    elif path == "/" or path.endswith(".html"):
        h["Cache-Control"] = "no-cache"
    elif path.endswith((".js", ".css")):
        h["Cache-Control"] = "public, max-age=3600"
    return response

@app.errorhandler(413)
def request_too_large(_error):
    return jsonify(error="Request is too large. Please shorten the text."), 413

@app.errorhandler(BusyError)
def busy(_error):
    return jsonify(error="The local AI is busy with other requests. Please try again in a moment."), 503

@app.get("/api/csrf")
def csrf_token():
    token = session.get("_csrf_token")
    if not token:
        token = secrets.token_urlsafe(32)
        session["_csrf_token"] = token
    response = jsonify(token=token)
    response.headers["Cache-Control"] = "no-store"
    return response

@app.get("/api/status")
def status():
    return jsonify({**hf.status(), "ollama": ollama.status(), "sarvam_tts": sarvam_tts.enabled(), "tts_provider": "sarvam-bulbul-v3" if sarvam_tts.enabled() else "browser-native-fallback", "chat_engine": "ollama-local", "scam_reputation": {"openphish_feed": os.environ.get("OPENPHISH_ENABLED", "1") != "0", "google_safe_browsing": bool(os.environ.get("GOOGLE_SAFE_BROWSING_API_KEY")), "urlhaus": bool(os.environ.get("URLHAUS_AUTH_KEY"))}})

@app.post("/api/scam")
def scam():
    data = request.get_json(silent=True) or {}
    msg = data.get("message", "")
    if not isinstance(msg, str) or not msg.strip():
        return jsonify(error="Please provide a message or URL to check."), 400
    msg = msg.strip()[:1000]
    hits = match_rules(msg)
    try:
        classes = list(model.classes_)
        scam_index = classes.index(1) if 1 in classes else len(classes) - 1
        model_score = float(model.predict_proba([msg])[0][scam_index])
    except Exception:
        model_score = 0.0
    tp = hf.scam_prob(msg)
    classifier_score = max(model_score, float(tp or 0.0))
    url_results = scam_intel.scan_text(msg)
    phone_signals = scam_intel.inspect_phone_numbers(msg)
    url_score = max([u.get("score", 0) for u in url_results] or [0])
    intel_hits = [f for u in url_results for f in u.get("reputation", {}).get("findings", [])]
    rule_score = min(100, sum(RULE_WEIGHTS.get(code, 10) for code, _ in hits))
    phone_score = max([x["score"] for x in phone_signals] or [0])
    combined = max(round(classifier_score * 100), rule_score, url_score, phone_score)
    checked = list(dict.fromkeys(provider for u in url_results for provider in u.get("reputation", {}).get("checked", [])))
    intel_errors = [err for u in url_results for err in u.get("reputation", {}).get("errors", [])]
    
    incomplete_url_check = bool(url_results) and any(
        not u.get("reputation", {}).get("checked")
        or u.get("reputation", {}).get("errors")
        for u in url_results
    )

    if intel_hits:
        risk = "critical"

    elif incomplete_url_check and (
        rule_score < 35
        and phone_score < 35
        and url_score < 35
        and len(hits) < 2
    ):
        # An incomplete reputation check must not be presented as a
        # clean result or escalated solely by an uncertain ML prediction.
        risk = "unknown"

    elif combined >= 65 or len(hits) >= 3:
        risk = "high"

    elif combined >= 35 or len(hits) >= 2:
        risk = "medium"

    elif incomplete_url_check:
        risk = "unknown"

    else:
        risk = "low"

    reasons = [r for _, r in hits]
    reasons.extend(x["reason"] for x in phone_signals)
    for u in url_results:
        reasons.extend(u.get("reasons", []))
        if u.get("reputation", {}).get("findings"):
            reasons.append("A configured threat-intelligence provider has listed this URL.")
    if url_results and not checked and not intel_hits:
        reasons.append("No live reputation provider is configured; this URL remains unverified, not safe.")
    if intel_errors:
        reasons.append("One or more reputation checks could not be completed. Treat the result as incomplete.")
    if not reasons:
        reasons.append("No strong warning pattern was identified by the available checks. This is not proof of safety.")
    suspicious = risk in ("medium", "high", "critical")
    category_code = ("malicious" if intel_hits else
                    "link" if url_results else
                    "upi" if any(c == "upi" for c, _ in hits) else
                    "bank" if any(c in ("private", "fee") for c, _ in hits) else
                    "remote" if any(c == "remote_access" for c, _ in hits) else
                    "phone" if phone_signals else
                    "prize" if any(c in ("prize", "impersonation") for c, _ in hits) else "none")
    category = {"malicious": "Known malicious URL indicator", "link": "Possible phishing / suspicious link",
                "upi": "Possible UPI / payment scam", "bank": "Possible payment or banking scam",
                "remote": "Possible remote-access scam", "phone": "Possible suspicious contact number",
                "prize": "Possible prize / impersonation scam", "none": "No strong pattern identified"}[category_code]
    return jsonify(suspicious=suspicious, risk_level=risk, risk_score=combined,
                   probability=round(classifier_score, 2), baseline=round(model_score, 2),
                   checked_at=__import__("datetime").datetime.now(__import__("datetime").timezone.utc).isoformat(),
                   analysis_scope="Submitted text is analysed for patterns; each extracted URL is checked against enabled threat-intelligence sources. Feed sources may update periodically.",
                   engine="transformer+rules" if tp is not None else "logistic-regression+rules",
                   category=category, category_code=category_code, suspicious_url=bool(url_results), urls=url_results,
                   reputation_checked=checked, reputation_errors=intel_errors,
                   reputation_match=bool(intel_hits), codes=[c for c, _ in hits], reasons=reasons,
                   training_note="The bundled classifier includes real English SMS spam data plus author-written synthetic Indian-language examples. It has not been validated as a production-grade classifier on a representative live Indian SMS dataset.",
                   warning="A low/unknown result does not establish that a message or website is safe.")

# ---------- Independent local Ollama chatbot (no FAQ or cloud-AI fallback) ----------
@app.post("/api/chat")
def chat():
    data = request.get_json(silent=True) or {}
    q = data.get("question", "")
    lang = data.get("lang", "en")
    history = data.get("history", [])
    mode = data.get("mode", "normal")
    if not isinstance(q, str) or not q.strip():
        return jsonify(error="Please enter a question."), 400
    if len(q) > 500:
        return jsonify(error="Please keep your question under 500 characters."), 400
    if lang not in ("en", "kn", "ta", "hi"):
        lang = "en"
    if not isinstance(history, list):
        history = []
    history = history[-8:]
    if mode not in ("normal", "simple", "steps"):
        mode = "normal"
    try:
        with ollama_slot():
            smart = ollama.chat(q.strip(), lang, history=history, mode=mode)
        if smart:
            return jsonify(answer=smart, engine="ollama-local",
                           model=os.environ.get("OLLAMA_MODEL", "gemma3:4b"))
        return jsonify(error="The local AI returned an empty answer. Please try again."), 503
    except BusyError:
        raise
    except Exception as e:
        print("Local Ollama chat unavailable:", type(e).__name__)
        return jsonify(error="Local AI is unavailable. Start Ollama and make sure the SilverClick model is installed. No FAQ or cloud-AI fallback is used."), 503

@app.post("/api/tts")
def tts():
    data = request.get_json(silent=True) or {}
    text = data.get("text", "")
    voice_lang = data.get("lang", "en")
    if not isinstance(text, str) or not text.strip():
        return jsonify(error="Please provide text to read."), 400
    if voice_lang not in ("en", "kn", "ta", "hi"):
        voice_lang = "en"
    if not sarvam_tts.enabled():
        return jsonify(error="Sarvam voice is not configured. Browser voice is the local fallback."), 501
    try:
        return Response(sarvam_tts.synthesize(text[:2500], voice_lang), mimetype="audio/wav",
                        headers={"Cache-Control": "no-store", "X-SilverClick-TTS": "sarvam-bulbul-v3"})
    except Exception as e:
        print("Sarvam TTS error:", type(e).__name__)
        return jsonify(error="Sarvam voice service is temporarily unavailable."), 502

@app.post("/api/translate")
def translate():
    data = request.get_json(silent=True) or {}
    text_value = data.get("text", "")
    target = data.get("target_lang", data.get("lang", "en"))
    source = data.get("source_lang", "auto")
    if not isinstance(text_value, str) or not text_value.strip():
        return jsonify(error="Please provide text to translate."), 400
    if len(text_value) > 1500:
        return jsonify(error="Please keep the text under 1,500 characters."), 400
    if target not in ("en", "kn", "ta", "hi"):
        target = "en"
    if source not in ("auto", "en", "kn", "ta", "hi"):
        source = "auto"
    try:
        with ollama_slot():
            translated = ollama.translate_text(text_value.strip(), target, source)
        if translated:
            return jsonify(text=translated, engine="ollama-local")
    except BusyError:
        raise
    except Exception as e:
        print("Local translation unavailable:", type(e).__name__)
    return jsonify(error="Local translation is unavailable. Please check that Ollama is running."), 503

@app.get("/")
def index():
    return send_from_directory(FRONTEND, "index.html")


# ---------- Local user accounts and learning progress ----------
# SQLite is suitable for a small local/demo deployment. Use a managed database
# and HTTPS for a public multi-user deployment.
DB_PATH = os.environ.get("SILVERCLICK_DB_PATH", os.path.join(os.path.dirname(__file__), "silverclick_users.db"))
os.makedirs(os.path.dirname(os.path.abspath(DB_PATH)), exist_ok=True)

@contextmanager
def db():
    """SQLite connection that commits on success, rolls back on error and always closes."""
    con = sqlite3.connect(DB_PATH, timeout=15)
    con.row_factory = sqlite3.Row
    con.execute("PRAGMA foreign_keys=ON")
    con.execute("PRAGMA busy_timeout=15000")
    try:
        yield con
        con.commit()
    except Exception:
        con.rollback()
        raise
    finally:
        con.close()

def init_db():
    with db() as con:
        con.execute("PRAGMA journal_mode=WAL")
        con.execute("""CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT, username TEXT UNIQUE NOT NULL,
            password_hash TEXT NOT NULL, display_name TEXT NOT NULL,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP)""")
        con.execute("""CREATE TABLE IF NOT EXISTS progress (
            user_id INTEGER PRIMARY KEY, data TEXT NOT NULL DEFAULT '{}',
            updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY(user_id) REFERENCES users(id))""")
init_db()

def clear_auth_session():
    token = session.get("_csrf_token") or secrets.token_urlsafe(32)
    session.clear()
    session["_csrf_token"] = token


def signed_in():
    return bool(session.get("user_id"))

@app.get("/api/account")
def account_info():
    if not signed_in():
        return jsonify(user=None)
    with db() as con:
        row = con.execute("SELECT id, username, display_name FROM users WHERE id=?",
                          (session["user_id"],)).fetchone()
    if not row:
        clear_auth_session()
        return jsonify(user=None)
    return jsonify(user={"username": row["username"], "display_name": row["display_name"]})

@app.post("/api/register")
def register():
    data = request.get_json(silent=True) or {}
    username = str(data.get("username", "")).strip().lower()
    password = data.get("password", "")
    display_name = str(data.get("display_name", "")).strip()[:40]
    if not re.fullmatch(r"[a-z0-9_.-]{3,30}", username):
        return jsonify(error="Username must be 3–30 characters (letters, numbers, dot, _ or -)."), 400
    if not isinstance(password, str) or len(password) < 8 or len(password) > 128:
        return jsonify(error="Use a password between 8 and 128 characters."), 400
    if not display_name:
        return jsonify(error="Please enter your name."), 400
    try:
        with db() as con:
            cur = con.execute("INSERT INTO users(username,password_hash,display_name) VALUES(?,?,?)",
                (username, generate_password_hash(password), display_name))
            uid = cur.lastrowid
            con.execute("INSERT INTO progress(user_id,data) VALUES(?, '{}')", (uid,))
        clear_auth_session()
        session.permanent = True
        session["user_id"] = uid
        return jsonify(ok=True, user={"username": username, "display_name": display_name})
    except sqlite3.IntegrityError:
        return jsonify(error="That username is already in use. Please choose another."), 409

@app.post("/api/login")
def login():
    data = request.get_json(silent=True) or {}
    username = str(data.get("username", "")).strip().lower()
    password = data.get("password", "")
    with db() as con:
        row = con.execute("SELECT id,username,password_hash,display_name FROM users WHERE username=?",
                          (username,)).fetchone()
    if not row or not isinstance(password, str) or not check_password_hash(row["password_hash"], password):
        return jsonify(error="Username or password is incorrect."), 401
    clear_auth_session()
    session.permanent = True
    session["user_id"] = row["id"]
    return jsonify(ok=True, user={"username": row["username"], "display_name": row["display_name"]})

@app.post("/api/logout")
def logout():
    clear_auth_session()
    return jsonify(ok=True)

@app.get("/api/account/export")
def export_account_data():
    if not signed_in():
        return jsonify(error="Please sign in first."), 401
    with db() as con:
        user = con.execute("SELECT username, display_name, created_at FROM users WHERE id=?", (session["user_id"],)).fetchone()
        progress = con.execute("SELECT data, updated_at FROM progress WHERE user_id=?", (session["user_id"],)).fetchone()
    return jsonify(export_version=1, exported_at=__import__("datetime").datetime.now(__import__("datetime").timezone.utc).isoformat(),
                   account=dict(user) if user else {},
                   progress=json.loads(progress["data"]) if progress else {},
                   progress_updated_at=progress["updated_at"] if progress else None)

@app.post("/api/account/delete")
def delete_account():
    if not signed_in():
        return jsonify(error="Please sign in first."), 401
    data = request.get_json(silent=True) or {}
    password = data.get("password", "")
    if not isinstance(password, str) or not password:
        return jsonify(error="Enter your password to confirm account deletion."), 400
    with db() as con:
        row = con.execute("SELECT password_hash FROM users WHERE id=?", (session["user_id"],)).fetchone()
        if not row or not check_password_hash(row["password_hash"], password):
            return jsonify(error="The password is incorrect. Your account was not deleted."), 401
        con.execute("DELETE FROM progress WHERE user_id=?", (session["user_id"],))
        con.execute("DELETE FROM users WHERE id=?", (session["user_id"],))
    clear_auth_session()
    return jsonify(ok=True)

@app.get("/api/progress")
def get_progress():
    if not signed_in():
        return jsonify(error="Please sign in first."), 401
    with db() as con:
        row = con.execute("SELECT data FROM progress WHERE user_id=?", (session["user_id"],)).fetchone()
    return jsonify(progress=json.loads(row["data"]) if row else {})

@app.post("/api/progress")
def put_progress():
    if not signed_in():
        return jsonify(error="Please sign in first."), 401
    data = request.get_json(silent=True) or {}
    progress = data.get("progress")
    if not isinstance(progress, dict):
        return jsonify(error="Invalid progress data."), 400
    # Keep the stored record small and accept only the known progress fields.
    clean = {"scores": {}, "practice_count": 0, "completed_practices": [], "history": []}
    scores = progress.get("scores", {})
    if isinstance(scores, dict):
        clean["scores"] = {str(k)[:20]: max(0, min(100, int(v)))
                           for k, v in scores.items()
                           if str(k) in {"phone", "net", "wa", "pay", "safe"}
                           and str(v).isdigit()}
    try:
        clean["practice_count"] = max(0, min(100000, int(progress.get("practice_count", 0))))
    except (TypeError, ValueError):
        pass
    allowed_practices = {"wifi", "contact", "call", "whatsapp", "photo", "video", "maps", "search", "upi", "sms"}
    done = progress.get("completed_practices", [])
    if isinstance(done, list):
        clean["completed_practices"] = sorted({str(x) for x in done if str(x) in allowed_practices})
    history = progress.get("history", [])
    if isinstance(history, list):
        clean["history"] = [str(x)[:100] for x in history[-30:]]
    with db() as con:
        row = con.execute("SELECT data FROM progress WHERE user_id=?", (session["user_id"],)).fetchone()
        try:
            old = json.loads(row["data"]) if row else {}
        except ValueError:
            old = {}
        # Merge instead of replace so a new device with empty local progress cannot wipe saved progress.
        merged = {
            "scores": {**(old.get("scores") or {}), **clean["scores"]},
            "practice_count": max(int(old.get("practice_count") or 0), clean["practice_count"]),
            "completed_practices": sorted(set(old.get("completed_practices") or []) | set(clean["completed_practices"])),
            "history": clean["history"] or (old.get("history") or []),
        }
        con.execute("""INSERT INTO progress(user_id,data) VALUES(?,?)
          ON CONFLICT(user_id) DO UPDATE SET data=excluded.data, updated_at=CURRENT_TIMESTAMP""",
          (session["user_id"], json.dumps(merged)))
    return jsonify(ok=True, progress=merged)

@app.post("/api/feedback")
def feedback():
    data = request.get_json(silent=True) or {}
    text = " ".join(str(data.get("feedback", "")).split())[:500]
    if not text:
        return jsonify(error="Please enter feedback."), 400
    # No personal or account data is requested. Store feedback locally for review.
    feedback_dir = os.environ.get("SILVERCLICK_DATA_DIR", os.path.dirname(__file__))
    os.makedirs(feedback_dir, exist_ok=True)
    path = os.path.join(feedback_dir, "assistant_feedback.txt")
    with open(path, "a", encoding="utf-8") as f:
        f.write(text + "\n")
    return jsonify(ok=True)


if __name__ == "__main__":
    # Never expose Flask's interactive debugger in a deployed environment.
    app.run(host="0.0.0.0" if APP_ENV == "production" else "127.0.0.1", port=int(os.environ.get("PORT", "5000")), debug=False)
