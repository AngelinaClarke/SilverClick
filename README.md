<p align="center">
  <img src="./public/icon.svg" alt="SilverClick Logo" width="88" height="88" />
</p>

<h1 align="center">SilverClick</h1>

<p align="center">
  <strong>Learn Technology. Stay Safe.</strong><br />
  Multilingual Digital Literacy, AI Companion &amp; Real-Time Scam Defense Web App for Older Adults and Families
</p>

---

## Overview

**SilverClick** helps senior citizens and first-time smartphone users build everyday confidence and protect themselves against digital fraud. Designed with accessibility first, it combines interactive phone simulations, step-by-step lessons and quizzes, multi-signal scam detection, an open-domain AI assistant (**SilverBot**), full-page translation with built-in voice-over, and a Family Caregiver protection loop.

Built natively in **English, Kannada (ಕನ್ನಡ), Tamil (தமிழ்), and Hindi (हिन्दी)**, with full-page Read Aloud translation and neural voice synthesis across **19+ Indian and global languages** (Telugu, Malayalam, Marathi, Bengali, Gujarati, Punjabi, Urdu, Arabic, Spanish, French, German, Japanese, Korean, Portuguese, and Chinese).

---

## Key Features

- **Guided Lessons & 5-Question Quizzes**
  - Covers Smartphone Basics, Internet Browsing, WhatsApp Safety, UPI Payments, and Scam Prevention.
  - 5-question interactive quizzes per lesson with answer review, progress tracking, and achievement badges.

- **Interactive Practice Phone (12 Safe Drills)**
  - Hands-on simulated smartphone drills for Wi-Fi, contacts, voice/video calls, Maps, UPI payments, incoming scam calls, fake banking sites, UPI cashback traps, and rogue public Wi-Fi.

- **Unified Scam Checker & Common Scams Guide**
  - **Multi-Signal Engine (`/api/scam`)**: Analyzes text patterns, suspicious links & redirects, verified Indian bank/government domain allowlists, homograph/lookalike domains, phone numbers, QR/UPI collect payloads, and `.apk` permissions/signing certificates (read-only, never installs).
  - **Regional Screenshot OCR**: Client-side Tesseract.js OCR with optional offline regional language & font pack caching.
  - **Downloadable Reports**: Export detailed safety scan results in JSON or plain-text TXT format.
  - **6 Detailed Scam Guides**: Plain-language breakdowns covering UPI Collect traps, Bank KYC/OTP phishing, Fake APK & screen-sharing scams, "Digital Arrest" impersonation, Prize/Fee scams, and Phishing Links.

- **Family Caregiver Protection Loop & Multi-Contact SOS**
  - Save, edit, remove, and contact **up to 6 trusted family members** (name, relation, and phone/WhatsApp number) with duplicate & format validation.
  - One-tap **Call**, **WhatsApp Alert**, and **SMS Alert** per saved family member from both **Scam Check** and **Help! (SOS)**.
  - **Remote Caregiver Sync Links**: Generate a shareable review URL (`?caregiver=...`) so family members on another device can mark a suspicious message as **Safe** or **Block Now** with a note that syncs back automatically.
  - **Offline-Ready 1930 SOS**: Works offline with a 5-step emergency checklist, immediate quick-lock bank/UPI guidance, and a multilingual **1930 Cybercrime Call Script**.

- **SilverBot AI Assistant (`/api/chat`)**
  - Answers both everyday smartphone/safety questions and general open-domain questions (science, cooking, travel, health awareness, writing, and more) with Simple, Normal, and Step-by-Step modes plus Google Search grounding.

- **Live Voice & Full-Page Read Aloud Translation**
  - Complete-page translation and built-in Read Aloud voice-over across 19+ languages (including RTL support for Arabic/Urdu) backed by cached neural TTS (`/api/tts`) with automatic browser fallback.
  - Dedicated **Live Voice Translator** for real-time spoken & typed translation.

- **Accessibility & Privacy Controls**
  - **Senior Quick Mode** (large simplified 4-card launch grid), **Dark Mode**, **High Contrast (WCAG AAA)**, adjustable font size (`16px–28px`), and **Reduced Motion**.
  - Opt-in consent controls for analytics, cloud voice synthesis, and external threat lookups.

---

## Tech Stack

- **Frontend**: React 19, TypeScript, Tailwind CSS v4, Motion (`motion/react`), Lucide Icons, Tesseract.js, jsQR, Vite 8 + `vite-plugin-pwa`
- **Backend**: Node.js, Express, WebSockets (`ws`), Gemini SDK (`@google/genai`) with multi-model fallback cascade & optional Ollama local LLM support
- **Database**: SQLite WAL (`silverclick.sqlite`) for local zero-config persistence + full PostgreSQL support (`DATABASE_URL` & `migrations/001_init.sql`) for cloud deployments
- **Security**: Signed HMAC session cookies, double-submit CSRF tokens, `scrypt` password hashing, strict Security/CSP headers, SSRF private-IP filtering, and SQL-backed rate limiting

---

## Local Setup

### Prerequisites
- **Node.js 22+**
- A **Gemini API Key** from [Google AI Studio](https://aistudio.google.com/)

### Installation & Running

```bash
# 1. Install dependencies
npm install

# 2. Copy environment template and configure your keys
cp .env.example .env
```

Add your keys inside `.env`:
```env
GEMINI_API_KEY="your_gemini_api_key"
SESSION_SECRET="replace_with_32_plus_random_characters"
APP_URL="http://localhost:3000"
# Optional: PostgreSQL connection string for persistent cloud hosting
# DATABASE_URL="postgresql://..."
```

Start the development server:
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start Express + Vite development server on port `3000` |
| `npm run build` | Build production client bundle and PWA assets into `dist/` |
| `npm start` | Run the production server (`NODE_ENV=production node server.ts`) |
| `npm run lint` | Run TypeScript type checking (`tsc --noEmit`) |
| `npm test` | Run unit and API integration tests (`31` tests) |
| `npm run test:e2e` | Run Playwright end-to-end browser verification |

---

## Free Deployment Guide (Render + PostgreSQL)

Because SilverClick runs a Node.js backend for AI scam analysis, translation, voice synthesis, and caregiver sync, deploy it on a Node.js host rather than a static-only host:

1. Push your code to **GitHub**.
2. Create a free PostgreSQL database on **[Neon](https://neon.tech)** or **[Supabase](https://supabase.com)** and copy its `DATABASE_URL` connection string *(ensures accounts, translation cache, and caregiver links persist across server restarts)*.
3. Sign in to **[Render](https://render.com)** and click **New + → Web Service**, then connect your GitHub repository.
4. Set the build and start commands:
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `npm start`
5. Add the following **Environment Variables** in Render:
   - `NODE_ENV` = `production`
   - `GEMINI_API_KEY` = your Gemini API key
   - `SESSION_SECRET` = a random 32+ character secret string
   - `APP_URL` = your live Render URL (e.g. `https://your-app.onrender.com`)
   - `DATABASE_URL` = your Neon or Supabase PostgreSQL connection string
6. Click **Deploy Web Service**.

See [DEPLOYMENT.md](./DEPLOYMENT.md) for additional production security, HTTPS cookie, and backup details.
