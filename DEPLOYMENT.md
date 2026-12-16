# SilverClick Deployment, AI Providers, Database & Operations Guide

## 1. Environment Variables
Set these in production behind HTTPS (Cloud Run / Nginx / reverse proxy):
- `NODE_ENV=production`
- `PORT=3000`
- `SESSION_SECRET=<32+ random hex bytes>` (required in production; signed `sc_session` and `sc_csrf` HMAC cookies)
- `GEMINI_API_KEY=<server-side Gemini API key>`
- `SARVAM_API_KEY=<optional Indian-language neural TTS fallback key>`
- `OLLAMA_URL=http://127.0.0.1:11434` (optional local/VPC Ollama server fallback)
- `OLLAMA_MODEL=gemma3:4b`
- `GOOGLE_SAFE_BROWSING_API_KEY` & `URLHAUS_AUTH_KEY` (optional extra URL reputation feeds alongside OpenPhish)

## 2. Database & PostgreSQL Migration
- By default, SilverClick persists accounts, learning progress (`scores`, preferred language, all 12 practice drills including `scamcall`, `upitrap`, `banklogin`, and `fakewifi`), privacy consent records, anonymized safety scan counts, and feedback atomically in `data/silverclick.db.json` (configurable via `SILVERCLICK_DATA_DIR`).
- To migrate to external **PostgreSQL**: apply `migrations/001_init.sql` (`psql "$DATABASE_URL" -f migrations/001_init.sql`).

## 3. HTTPS, Cookies, WebSockets & Security Controls
- Set `trust proxy` (enabled in `server.ts`) behind your TLS terminator so `X-Forwarded-Proto: https` enables `HttpOnly; Secure; SameSite=None; Partitioned` cookies automatically.
- All mutating `/api/*` endpoints enforce signed double-submit CSRF tokens (`GET /api/csrf` -> `X-CSRF-Token`) and same-origin validation, pluggable distributed rate limits (`setDistributedRateLimiter`), salted `scrypt` password hashing, and SSRF IP/hostname filtering (`127.0.0.1`, private LAN ranges, `.local`/`.internal`, and `169.254.169.254` metadata endpoints blocked).
- WebSocket `/ws/live` checks origin headers (`verifyWsOrigin`), enforces per-IP and global connection limits (`WsConnectionTracker`), and requires `voiceAiOptIn` consent.

## 4. Monitoring, Health Checks & Automated Backups
- **Liveness / Metrics**: `GET /api/health` returns `uptime_seconds`, `memory_mb`, persistence counters, Threat DB status, and live Gemini/Sarvam/Ollama readiness.
- **Capability Discovery**: `GET /api/status` and `GET /api/ai/providers` report active AI and threat-feed readiness.
- **Automated Verified Backups**: Server storage periodically creates SHA-256 verified JSON backup snapshots under `data/backups/` (`createBackupSnapshot` & `verifyBackupIntegrity`, retaining up to 10 snapshots). Authenticated users can also download their own data archive anytime via `GET /api/account/export`.

## 5. Verification Commands
- `npm test` — runs unit & API integration tests (`tests/*.test.ts`)
- `npm run lint` — TypeScript type checking
- `npm run build` — production Vite + PWA bundle
