import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import pg from "pg";
import type { RateLimitResult } from "./security.ts";

const require = createRequire(import.meta.url);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.resolve(__dirname, "..");

const ALLOWED_LESSONS = new Set(["phone", "net", "wa", "pay", "safe"]);
export const ALLOWED_PRACTICES = new Set([
  "wifi",
  "contact",
  "call",
  "whatsapp",
  "photo",
  "video",
  "maps",
  "search",
  "upi",
  "sms",
  "scamcall",
  "upitrap",
  "banklogin",
  "fakewifi",
]);

export interface StoredUser {
  username: string;
  displayName: string;
  passwordHash: string;
  createdAt: string;
}

export interface ProgressRecord {
  scores: Record<string, number>;
  practice_count: number;
  completed_practices: string[];
  history: string[];
  preferred_lang?: "en" | "kn" | "ta" | "hi";
  updatedAt?: string;
}

export interface SafetyScanLog {
  id: string;
  username: string | null;
  riskLevel: "low" | "medium" | "high" | "critical" | "unknown";
  riskScore: number;
  categoryCode: string;
  hasUrl: boolean;
  hasImage: boolean;
  provider: string;
  createdAt: string;
}

export interface ConsentRecord {
  analyticsOptIn: boolean;
  voiceAiOptIn: boolean;
  remoteLookupOptIn: boolean;
  updatedAt: string;
}

export interface FeedbackEntry {
  id: string;
  message: string;
  createdAt: string;
}

export type CaregiverDecision = "pending" | "safe" | "block";

export interface CaregiverReviewRecord {
  id: string;
  familyName: string;
  riskLevel: SafetyScanLog["riskLevel"];
  riskScore: number;
  category: string;
  snippet: string;
  decision: CaregiverDecision;
  caregiverNote: string;
  decidedAt: string | null;
  expiresAt: string;
  createdAt: string;
}

interface LegacyJsonSchema {
  users?: Record<string, StoredUser>;
  progress?: Record<string, ProgressRecord>;
  consents?: Record<string, ConsentRecord>;
  safetyLogs?: SafetyScanLog[];
  feedback?: FeedbackEntry[];
}

export interface BackupVerificationResult {
  ok: boolean;
  file: string;
  sha256: string;
  usersCount: number;
  safetyLogsCount: number;
  createdAt: string;
}

interface SqliteStatementSync {
  run(...params: unknown[]): { changes?: number | bigint; lastInsertRowid?: number | bigint };
  get(...params: unknown[]): Record<string, unknown> | undefined;
  all(...params: unknown[]): Array<Record<string, unknown>>;
}

interface SqliteDatabaseSync {
  exec(sql: string): void;
  prepare(sql: string): SqliteStatementSync;
  close(): void;
}

function loadSqliteConstructor(): new (path: string) => SqliteDatabaseSync {
  const mod = require("node:sqlite") as { DatabaseSync: new (path: string) => SqliteDatabaseSync };
  return mod.DatabaseSync;
}

function hashToken(rawToken: string): string {
  return crypto.createHash("sha256").update(rawToken).digest("hex");
}

function resolveSqlitePath(customFilePath?: string): string {
  if (customFilePath) {
    if (/\.json$/i.test(customFilePath)) {
      return customFilePath.replace(/\.json$/i, ".sqlite");
    }
    return customFilePath;
  }
  const customDir = process.env.SILVERCLICK_DATA_DIR
    ? path.resolve(PROJECT_ROOT, process.env.SILVERCLICK_DATA_DIR)
    : path.resolve(PROJECT_ROOT, "data");
  return path.join(customDir, "silverclick.sqlite");
}

function resolveLegacyJsonPath(sqliteFilePath: string, customFilePath?: string): string {
  if (customFilePath && /\.json$/i.test(customFilePath)) {
    return customFilePath;
  }
  return path.join(path.dirname(sqliteFilePath), "silverclick.db.json");
}

export class SilverClickStore {
  private readonly sqlitePath: string;
  private readonly legacyJsonPath: string;
  private readonly databaseUrl: string;
  private sqlite: SqliteDatabaseSync | null = null;
  private pgPool: pg.Pool | null = null;
  private readyPromise: Promise<void> | null = null;
  private lastBackupAt: string | null = null;
  private lastRatePrune = 0;

  constructor(customFilePath?: string, forceSqliteOnly = false) {
    this.sqlitePath = resolveSqlitePath(customFilePath);
    this.legacyJsonPath = resolveLegacyJsonPath(this.sqlitePath, customFilePath);
    this.databaseUrl = forceSqliteOnly ? "" : String(process.env.DATABASE_URL || "").trim();
  }

  private async ensureReady(): Promise<void> {
    if (!this.readyPromise) {
      this.readyPromise = this.init().catch((err) => {
        this.readyPromise = null;
        throw err;
      });
    }
    return this.readyPromise;
  }

  private async init(): Promise<void> {
    if (this.databaseUrl) {
      this.pgPool = new pg.Pool({
        connectionString: this.databaseUrl,
        max: 10,
        idleTimeoutMillis: 30_000,
        ssl: process.env.PGSSL === "1" ? { rejectUnauthorized: false } : undefined,
      });
      await this.pgPool.query(`
        CREATE TABLE IF NOT EXISTS users (
          id BIGSERIAL PRIMARY KEY,
          username VARCHAR(30) NOT NULL UNIQUE,
          display_name VARCHAR(40) NOT NULL,
          password_hash TEXT NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
        CREATE TABLE IF NOT EXISTS user_progress (
          user_id BIGINT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
          scores JSONB NOT NULL DEFAULT '{}'::jsonb,
          practice_count INTEGER NOT NULL DEFAULT 0 CHECK (practice_count >= 0),
          completed_practices TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
          history TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
          preferred_lang VARCHAR(8) NOT NULL DEFAULT 'en',
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
        CREATE TABLE IF NOT EXISTS consent_records (
          subject_key VARCHAR(64) PRIMARY KEY,
          analytics_opt_in BOOLEAN NOT NULL DEFAULT FALSE,
          voice_ai_opt_in BOOLEAN NOT NULL DEFAULT FALSE,
          remote_lookup_opt_in BOOLEAN NOT NULL DEFAULT FALSE,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
        CREATE TABLE IF NOT EXISTS safety_scan_logs (
          id VARCHAR(64) PRIMARY KEY,
          username VARCHAR(30) REFERENCES users(username) ON DELETE CASCADE,
          risk_level VARCHAR(16) NOT NULL,
          risk_score SMALLINT NOT NULL CHECK (risk_score >= 0 AND risk_score <= 100),
          category_code VARCHAR(24) NOT NULL,
          has_url BOOLEAN NOT NULL DEFAULT FALSE,
          has_image BOOLEAN NOT NULL DEFAULT FALSE,
          provider VARCHAR(48) NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
        CREATE INDEX IF NOT EXISTS idx_safety_scan_logs_user_time
          ON safety_scan_logs (username, created_at DESC);
        CREATE TABLE IF NOT EXISTS feedback_entries (
          id VARCHAR(64) PRIMARY KEY,
          message VARCHAR(500) NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
        CREATE TABLE IF NOT EXISTS caregiver_reviews (
          id VARCHAR(64) PRIMARY KEY,
          share_token_hash VARCHAR(64) NOT NULL UNIQUE,
          owner_username VARCHAR(30),
          family_name VARCHAR(40) NOT NULL DEFAULT '',
          risk_level VARCHAR(16) NOT NULL,
          risk_score SMALLINT NOT NULL CHECK (risk_score >= 0 AND risk_score <= 100),
          category VARCHAR(64) NOT NULL,
          snippet VARCHAR(300) NOT NULL,
          decision VARCHAR(16) NOT NULL DEFAULT 'pending',
          caregiver_note VARCHAR(200) NOT NULL DEFAULT '',
          decided_at TIMESTAMPTZ,
          expires_at TIMESTAMPTZ NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
        CREATE INDEX IF NOT EXISTS idx_caregiver_reviews_expires
          ON caregiver_reviews (expires_at);
        CREATE TABLE IF NOT EXISTS rate_limit_hits (
          id BIGSERIAL PRIMARY KEY,
          rate_key VARCHAR(128) NOT NULL,
          hit_at_ms BIGINT NOT NULL
        );
        CREATE INDEX IF NOT EXISTS idx_rate_limit_hits_key_time
          ON rate_limit_hits (rate_key, hit_at_ms DESC);
        CREATE TABLE IF NOT EXISTS translation_cache (
          cache_key VARCHAR(96) PRIMARY KEY,
          target_lang VARCHAR(16) NOT NULL,
          source_text TEXT NOT NULL,
          translated_text TEXT NOT NULL,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
        CREATE INDEX IF NOT EXISTS idx_translation_cache_lang
          ON translation_cache (target_lang);
      `);
      return;
    }

    await fs.promises.mkdir(path.dirname(this.sqlitePath), { recursive: true });
    const DatabaseSync = loadSqliteConstructor();
    const db = new DatabaseSync(this.sqlitePath);
    db.exec(`
      PRAGMA journal_mode = WAL;
      PRAGMA foreign_keys = ON;
      PRAGMA busy_timeout = 5000;

      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT NOT NULL UNIQUE,
        display_name TEXT NOT NULL,
        password_hash TEXT NOT NULL,
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS user_progress (
        username TEXT PRIMARY KEY REFERENCES users(username) ON DELETE CASCADE,
        scores_json TEXT NOT NULL DEFAULT '{}',
        practice_count INTEGER NOT NULL DEFAULT 0,
        completed_practices_json TEXT NOT NULL DEFAULT '[]',
        history_json TEXT NOT NULL DEFAULT '[]',
        preferred_lang TEXT,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS consent_records (
        subject_key TEXT PRIMARY KEY,
        analytics_opt_in INTEGER NOT NULL DEFAULT 0,
        voice_ai_opt_in INTEGER NOT NULL DEFAULT 0,
        remote_lookup_opt_in INTEGER NOT NULL DEFAULT 0,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS safety_scan_logs (
        id TEXT PRIMARY KEY,
        username TEXT REFERENCES users(username) ON DELETE CASCADE,
        risk_level TEXT NOT NULL,
        risk_score INTEGER NOT NULL,
        category_code TEXT NOT NULL,
        has_url INTEGER NOT NULL DEFAULT 0,
        has_image INTEGER NOT NULL DEFAULT 0,
        provider TEXT NOT NULL,
        created_at TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_sqlite_safety_user_time
        ON safety_scan_logs (username, created_at DESC);

      CREATE TABLE IF NOT EXISTS feedback_entries (
        id TEXT PRIMARY KEY,
        message TEXT NOT NULL,
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS caregiver_reviews (
        id TEXT PRIMARY KEY,
        share_token_hash TEXT NOT NULL UNIQUE,
        owner_username TEXT,
        family_name TEXT NOT NULL DEFAULT '',
        risk_level TEXT NOT NULL,
        risk_score INTEGER NOT NULL,
        category TEXT NOT NULL,
        snippet TEXT NOT NULL,
        decision TEXT NOT NULL DEFAULT 'pending',
        caregiver_note TEXT NOT NULL DEFAULT '',
        decided_at TEXT,
        expires_at TEXT NOT NULL,
        created_at TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_sqlite_caregiver_expires
        ON caregiver_reviews (expires_at);

      CREATE TABLE IF NOT EXISTS rate_limit_hits (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        rate_key TEXT NOT NULL,
        hit_at_ms INTEGER NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_sqlite_rate_limit_key_time
        ON rate_limit_hits (rate_key, hit_at_ms DESC);

      CREATE TABLE IF NOT EXISTS translation_cache (
        cache_key TEXT PRIMARY KEY,
        target_lang TEXT NOT NULL,
        source_text TEXT NOT NULL,
        translated_text TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_sqlite_translation_cache_lang
        ON translation_cache (target_lang);
    `);
    this.sqlite = db;
    await this.migrateLegacyJsonIfNeeded();
  }

  private async migrateLegacyJsonIfNeeded(): Promise<void> {
    if (!this.sqlite || !fs.existsSync(this.legacyJsonPath)) return;
    const countRow = this.sqlite.prepare("SELECT COUNT(*) AS cnt FROM users").get();
    const feedbackRow = this.sqlite.prepare("SELECT COUNT(*) AS cnt FROM feedback_entries").get();
    if (Number(countRow?.cnt || 0) > 0 || Number(feedbackRow?.cnt || 0) > 0) {
      return;
    }
    try {
      const raw = await fs.promises.readFile(this.legacyJsonPath, "utf8");
      const parsed = JSON.parse(raw) as LegacyJsonSchema;
      this.sqlite.exec("BEGIN");
      try {
        const insertUser = this.sqlite.prepare(
          "INSERT OR IGNORE INTO users (username, display_name, password_hash, created_at) VALUES (?, ?, ?, ?)"
        );
        const insertProg = this.sqlite.prepare(
          `INSERT OR IGNORE INTO user_progress
            (username, scores_json, practice_count, completed_practices_json, history_json, preferred_lang, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?)`
        );
        for (const u of Object.values(parsed.users || {})) {
          if (!u?.username) continue;
          const uname = u.username.toLowerCase();
          insertUser.run(uname, u.displayName || uname, u.passwordHash, u.createdAt || new Date().toISOString());
          const p = parsed.progress?.[uname];
          if (p) {
            insertProg.run(
              uname,
              JSON.stringify(p.scores || {}),
              Number(p.practice_count || 0),
              JSON.stringify(p.completed_practices || []),
              JSON.stringify(p.history || []),
              p.preferred_lang || null,
              p.updatedAt || new Date().toISOString()
            );
          }
        }
        const insertConsent = this.sqlite.prepare(
          `INSERT OR IGNORE INTO consent_records
            (subject_key, analytics_opt_in, voice_ai_opt_in, remote_lookup_opt_in, updated_at)
           VALUES (?, ?, ?, ?, ?)`
        );
        for (const [key, c] of Object.entries(parsed.consents || {})) {
          insertConsent.run(
            key,
            c.analyticsOptIn ? 1 : 0,
            c.voiceAiOptIn ? 1 : 0,
            c.remoteLookupOptIn ? 1 : 0,
            c.updatedAt || new Date().toISOString()
          );
        }
        const insertScan = this.sqlite.prepare(
          `INSERT OR IGNORE INTO safety_scan_logs
            (id, username, risk_level, risk_score, category_code, has_url, has_image, provider, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
        );
        for (const l of parsed.safetyLogs || []) {
          insertScan.run(
            l.id,
            l.username,
            l.riskLevel,
            Number(l.riskScore || 0),
            l.categoryCode,
            l.hasUrl ? 1 : 0,
            l.hasImage ? 1 : 0,
            l.provider,
            l.createdAt || new Date().toISOString()
          );
        }
        const insertFb = this.sqlite.prepare(
          "INSERT OR IGNORE INTO feedback_entries (id, message, created_at) VALUES (?, ?, ?)"
        );
        for (const f of parsed.feedback || []) {
          insertFb.run(f.id, f.message, f.createdAt || new Date().toISOString());
        }
        this.sqlite.exec("COMMIT");
      } catch {
        this.sqlite.exec("ROLLBACK");
      }
    } catch {
      // Ignore invalid legacy JSON file
    }
  }

  async close(): Promise<void> {
    if (this.sqlite) {
      this.sqlite.close();
      this.sqlite = null;
    }
    if (this.pgPool) {
      await this.pgPool.end();
      this.pgPool = null;
    }
    this.readyPromise = null;
  }

  async getStats() {
    await this.ensureReady();
    if (this.pgPool) {
      const [uRes, sRes, cRes] = await Promise.all([
        this.pgPool.query("SELECT COUNT(*)::int AS cnt FROM users"),
        this.pgPool.query("SELECT COUNT(*)::int AS cnt FROM safety_scan_logs"),
        this.pgPool.query("SELECT COUNT(*)::int AS cnt FROM caregiver_reviews"),
      ]);
      return {
        backend: "postgresql",
        postgres_schema_ready: true,
        users_count: Number(uRes.rows[0]?.cnt || 0),
        safety_scans_logged: Number(sRes.rows[0]?.cnt || 0),
        caregiver_reviews_count: Number(cRes.rows[0]?.cnt || 0),
        storage_file: "postgresql",
        last_backup_at: this.lastBackupAt,
      };
    }

    const db = this.sqlite!;
    const uCnt = Number(db.prepare("SELECT COUNT(*) AS cnt FROM users").get()?.cnt || 0);
    const sCnt = Number(db.prepare("SELECT COUNT(*) AS cnt FROM safety_scan_logs").get()?.cnt || 0);
    const cCnt = Number(db.prepare("SELECT COUNT(*) AS cnt FROM caregiver_reviews").get()?.cnt || 0);
    return {
      backend: "sqlite-wal",
      postgres_schema_ready: true,
      users_count: uCnt,
      safety_scans_logged: sCnt,
      caregiver_reviews_count: cCnt,
      storage_file: path.basename(this.sqlitePath),
      last_backup_at: this.lastBackupAt,
    };
  }

  async getUser(username: string): Promise<StoredUser | null> {
    await this.ensureReady();
    const key = username.toLowerCase();
    if (this.pgPool) {
      const r = await this.pgPool.query(
        "SELECT username, display_name, password_hash, created_at FROM users WHERE username = $1",
        [key]
      );
      const row = r.rows[0];
      if (!row) return null;
      return {
        username: String(row.username),
        displayName: String(row.display_name),
        passwordHash: String(row.password_hash),
        createdAt: new Date(row.created_at).toISOString(),
      };
    }

    const row = this.sqlite!.prepare(
      "SELECT username, display_name, password_hash, created_at FROM users WHERE username = ?"
    ).get(key);
    if (!row) return null;
    return {
      username: String(row.username),
      displayName: String(row.display_name),
      passwordHash: String(row.password_hash),
      createdAt: String(row.created_at),
    };
  }

  async createUser(user: StoredUser): Promise<{ ok: boolean; error?: string }> {
    await this.ensureReady();
    const key = user.username.toLowerCase();
    if (this.pgPool) {
      const client = await this.pgPool.connect();
      try {
        await client.query("BEGIN");
        const exists = await client.query("SELECT id FROM users WHERE username = $1", [key]);
        if (exists.rows.length > 0) {
          await client.query("ROLLBACK");
          return { ok: false, error: "That username is already in use. Please choose another." };
        }
        const ins = await client.query(
          "INSERT INTO users (username, display_name, password_hash, created_at) VALUES ($1, $2, $3, $4) RETURNING id",
          [key, user.displayName, user.passwordHash, user.createdAt]
        );
        const userId = ins.rows[0].id;
        await client.query(
          "INSERT INTO user_progress (user_id, scores, practice_count, completed_practices, history, preferred_lang) VALUES ($1, '{}'::jsonb, 0, ARRAY[]::TEXT[], ARRAY[]::TEXT[], 'en')",
          [userId]
        );
        await client.query("COMMIT");
        return { ok: true };
      } catch (err) {
        await client.query("ROLLBACK");
        throw err;
      } finally {
        client.release();
      }
    }

    const db = this.sqlite!;
    const existing = db.prepare("SELECT username FROM users WHERE username = ?").get(key);
    if (existing) {
      return { ok: false, error: "That username is already in use. Please choose another." };
    }
    db.exec("BEGIN");
    try {
      db.prepare(
        "INSERT INTO users (username, display_name, password_hash, created_at) VALUES (?, ?, ?, ?)"
      ).run(key, user.displayName, user.passwordHash, user.createdAt);
      db.prepare(
        "INSERT INTO user_progress (username, scores_json, practice_count, completed_practices_json, history_json, preferred_lang, updated_at) VALUES (?, '{}', 0, '[]', '[]', NULL, ?)"
      ).run(key, new Date().toISOString());
      db.exec("COMMIT");
      return { ok: true };
    } catch (err) {
      db.exec("ROLLBACK");
      throw err;
    }
  }

  async deleteUser(username: string): Promise<void> {
    await this.ensureReady();
    const key = username.toLowerCase();
    if (this.pgPool) {
      await this.pgPool.query("DELETE FROM users WHERE username = $1", [key]);
      await this.pgPool.query("DELETE FROM consent_records WHERE subject_key = $1 OR subject_key = $2", [
        key,
        `user:${key}`,
      ]);
      return;
    }

    const db = this.sqlite!;
    db.exec("BEGIN");
    try {
      db.prepare("DELETE FROM users WHERE username = ?").run(key);
      db.prepare("DELETE FROM consent_records WHERE subject_key = ? OR subject_key = ?").run(key, `user:${key}`);
      db.exec("COMMIT");
    } catch (err) {
      db.exec("ROLLBACK");
      throw err;
    }
  }

  async getProgress(username: string): Promise<ProgressRecord> {
    await this.ensureReady();
    const key = username.toLowerCase();
    if (this.pgPool) {
      const r = await this.pgPool.query(
        `SELECT p.scores, p.practice_count, p.completed_practices, p.history, p.preferred_lang, p.updated_at
         FROM user_progress p
         JOIN users u ON u.id = p.user_id
         WHERE u.username = $1`,
        [key]
      );
      const row = r.rows[0];
      if (!row) {
        return { scores: {}, practice_count: 0, completed_practices: [], history: [] };
      }
      return {
        scores: (row.scores || {}) as Record<string, number>,
        practice_count: Number(row.practice_count || 0),
        completed_practices: Array.isArray(row.completed_practices) ? row.completed_practices : [],
        history: Array.isArray(row.history) ? row.history : [],
        preferred_lang: row.preferred_lang || undefined,
        updatedAt: row.updated_at ? new Date(row.updated_at).toISOString() : undefined,
      };
    }

    const row = this.sqlite!.prepare(
      "SELECT scores_json, practice_count, completed_practices_json, history_json, preferred_lang, updated_at FROM user_progress WHERE username = ?"
    ).get(key);
    if (!row) {
      return { scores: {}, practice_count: 0, completed_practices: [], history: [] };
    }
    return {
      scores: JSON.parse(String(row.scores_json || "{}")),
      practice_count: Number(row.practice_count || 0),
      completed_practices: JSON.parse(String(row.completed_practices_json || "[]")),
      history: JSON.parse(String(row.history_json || "[]")),
      preferred_lang: (row.preferred_lang as ProgressRecord["preferred_lang"]) || undefined,
      updatedAt: row.updated_at ? String(row.updated_at) : undefined,
    };
  }

  sanitizeProgress(raw: unknown): ProgressRecord {
    const src = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
    const scores: Record<string, number> = {};
    if (src.scores && typeof src.scores === "object") {
      for (const [k, v] of Object.entries(src.scores as Record<string, unknown>)) {
        if (ALLOWED_LESSONS.has(k) && typeof v === "number" && Number.isFinite(v)) {
          scores[k] = Math.max(0, Math.min(100, Math.round(v)));
        }
      }
    }
    const rawCount = Number(src.practice_count ?? 0);
    const practice_count = Number.isFinite(rawCount)
      ? Math.max(0, Math.min(100000, Math.round(rawCount)))
      : 0;
    const completed_practices = Array.isArray(src.completed_practices)
      ? Array.from(
          new Set(src.completed_practices.map((x) => String(x)).filter((x) => ALLOWED_PRACTICES.has(x)))
        ).sort()
      : [];
    const history = Array.isArray(src.history)
      ? src.history.map((h) => String(h).slice(0, 120)).slice(-30)
      : [];
    const rawLang = String(src.preferred_lang || "");
    const preferred_lang =
      rawLang === "en" || rawLang === "kn" || rawLang === "ta" || rawLang === "hi"
        ? rawLang
        : undefined;
    return { scores, practice_count, completed_practices, history, preferred_lang };
  }

  async mergeProgress(username: string, incomingRaw: unknown): Promise<ProgressRecord> {
    await this.ensureReady();
    const key = username.toLowerCase();
    const clean = this.sanitizeProgress(incomingRaw);
    const old = await this.getProgress(key);

    const mergedScores: Record<string, number> = { ...old.scores };
    for (const [k, v] of Object.entries(clean.scores)) {
      mergedScores[k] = Math.max(mergedScores[k] ?? 0, v);
    }

    const merged: ProgressRecord = {
      scores: mergedScores,
      practice_count: Math.max(old.practice_count || 0, clean.practice_count),
      completed_practices: Array.from(
        new Set([...(old.completed_practices || []), ...clean.completed_practices])
      ).sort(),
      history: clean.history.length ? clean.history : old.history || [],
      preferred_lang: clean.preferred_lang || old.preferred_lang,
      updatedAt: new Date().toISOString(),
    };

    if (this.pgPool) {
      await this.pgPool.query(
        `INSERT INTO user_progress (user_id, scores, practice_count, completed_practices, history, preferred_lang, updated_at)
         SELECT id, $2::jsonb, $3, $4::text[], $5::text[], $6, $7
         FROM users WHERE username = $1
         ON CONFLICT (user_id) DO UPDATE SET
           scores = EXCLUDED.scores,
           practice_count = EXCLUDED.practice_count,
           completed_practices = EXCLUDED.completed_practices,
           history = EXCLUDED.history,
           preferred_lang = EXCLUDED.preferred_lang,
           updated_at = EXCLUDED.updated_at`,
        [
          key,
          JSON.stringify(merged.scores),
          merged.practice_count,
          merged.completed_practices,
          merged.history,
          merged.preferred_lang || "en",
          merged.updatedAt,
        ]
      );
      return merged;
    }

    this.sqlite!.prepare(
      `INSERT INTO user_progress (username, scores_json, practice_count, completed_practices_json, history_json, preferred_lang, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT (username) DO UPDATE SET
         scores_json = excluded.scores_json,
         practice_count = excluded.practice_count,
         completed_practices_json = excluded.completed_practices_json,
         history_json = excluded.history_json,
         preferred_lang = excluded.preferred_lang,
         updated_at = excluded.updated_at`
    ).run(
      key,
      JSON.stringify(merged.scores),
      merged.practice_count,
      JSON.stringify(merged.completed_practices),
      JSON.stringify(merged.history),
      merged.preferred_lang || null,
      merged.updatedAt
    );
    return merged;
  }

  async getConsent(subjectKey: string): Promise<ConsentRecord> {
    await this.ensureReady();
    if (this.pgPool) {
      const r = await this.pgPool.query(
        "SELECT analytics_opt_in, voice_ai_opt_in, remote_lookup_opt_in, updated_at FROM consent_records WHERE subject_key = $1",
        [subjectKey]
      );
      const row = r.rows[0];
      if (!row) {
        return {
          analyticsOptIn: false,
          voiceAiOptIn: false,
          remoteLookupOptIn: false,
          updatedAt: new Date(0).toISOString(),
        };
      }
      return {
        analyticsOptIn: Boolean(row.analytics_opt_in),
        voiceAiOptIn: Boolean(row.voice_ai_opt_in),
        remoteLookupOptIn: Boolean(row.remote_lookup_opt_in),
        updatedAt: new Date(row.updated_at).toISOString(),
      };
    }

    const row = this.sqlite!.prepare(
      "SELECT analytics_opt_in, voice_ai_opt_in, remote_lookup_opt_in, updated_at FROM consent_records WHERE subject_key = ?"
    ).get(subjectKey);
    if (!row) {
      return {
        analyticsOptIn: false,
        voiceAiOptIn: false,
        remoteLookupOptIn: false,
        updatedAt: new Date(0).toISOString(),
      };
    }
    return {
      analyticsOptIn: Boolean(row.analytics_opt_in),
      voiceAiOptIn: Boolean(row.voice_ai_opt_in),
      remoteLookupOptIn: Boolean(row.remote_lookup_opt_in),
      updatedAt: String(row.updated_at),
    };
  }

  async saveConsent(subjectKey: string, input: Partial<ConsentRecord>): Promise<ConsentRecord> {
    await this.ensureReady();
    const prev = await this.getConsent(subjectKey);
    const next: ConsentRecord = {
      analyticsOptIn: typeof input.analyticsOptIn === "boolean" ? input.analyticsOptIn : prev.analyticsOptIn,
      voiceAiOptIn: typeof input.voiceAiOptIn === "boolean" ? input.voiceAiOptIn : prev.voiceAiOptIn,
      remoteLookupOptIn:
        typeof input.remoteLookupOptIn === "boolean" ? input.remoteLookupOptIn : prev.remoteLookupOptIn,
      updatedAt: new Date().toISOString(),
    };

    if (this.pgPool) {
      await this.pgPool.query(
        `INSERT INTO consent_records (subject_key, analytics_opt_in, voice_ai_opt_in, remote_lookup_opt_in, updated_at)
         VALUES ($1, $2, $3, $4, $5)
         ON CONFLICT (subject_key) DO UPDATE SET
           analytics_opt_in = EXCLUDED.analytics_opt_in,
           voice_ai_opt_in = EXCLUDED.voice_ai_opt_in,
           remote_lookup_opt_in = EXCLUDED.remote_lookup_opt_in,
           updated_at = EXCLUDED.updated_at`,
        [subjectKey, next.analyticsOptIn, next.voiceAiOptIn, next.remoteLookupOptIn, next.updatedAt]
      );
      return next;
    }

    this.sqlite!.prepare(
      `INSERT INTO consent_records (subject_key, analytics_opt_in, voice_ai_opt_in, remote_lookup_opt_in, updated_at)
       VALUES (?, ?, ?, ?, ?)
       ON CONFLICT (subject_key) DO UPDATE SET
         analytics_opt_in = excluded.analytics_opt_in,
         voice_ai_opt_in = excluded.voice_ai_opt_in,
         remote_lookup_opt_in = excluded.remote_lookup_opt_in,
         updated_at = excluded.updated_at`
    ).run(
      subjectKey,
      next.analyticsOptIn ? 1 : 0,
      next.voiceAiOptIn ? 1 : 0,
      next.remoteLookupOptIn ? 1 : 0,
      next.updatedAt
    );
    return next;
  }

  async recordSafetyScan(entry: Omit<SafetyScanLog, "id" | "createdAt">): Promise<void> {
    await this.ensureReady();
    const item: SafetyScanLog = {
      ...entry,
      username: entry.username ? entry.username.toLowerCase() : null,
      id: `scan_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      createdAt: new Date().toISOString(),
    };

    if (this.pgPool) {
      await this.pgPool.query(
        `INSERT INTO safety_scan_logs (id, username, risk_level, risk_score, category_code, has_url, has_image, provider, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
        [
          item.id,
          item.username,
          item.riskLevel,
          item.riskScore,
          item.categoryCode,
          item.hasUrl,
          item.hasImage,
          item.provider,
          item.createdAt,
        ]
      );
      return;
    }

    this.sqlite!.prepare(
      `INSERT INTO safety_scan_logs (id, username, risk_level, risk_score, category_code, has_url, has_image, provider, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      item.id,
      item.username,
      item.riskLevel,
      item.riskScore,
      item.categoryCode,
      item.hasUrl ? 1 : 0,
      item.hasImage ? 1 : 0,
      item.provider,
      item.createdAt
    );
  }

  async getSafetyReport(username: string | null) {
    await this.ensureReady();
    const cleanUser = username ? username.toLowerCase() : null;
    let relevant: SafetyScanLog[] = [];

    if (this.pgPool) {
      const r = cleanUser
        ? await this.pgPool.query(
            `SELECT id, username, risk_level, risk_score, category_code, has_url, has_image, provider, created_at
             FROM safety_scan_logs WHERE username = $1 ORDER BY created_at DESC LIMIT 300`,
            [cleanUser]
          )
        : await this.pgPool.query(
            `SELECT id, username, risk_level, risk_score, category_code, has_url, has_image, provider, created_at
             FROM safety_scan_logs WHERE username IS NULL ORDER BY created_at DESC LIMIT 300`
          );
      relevant = r.rows.map((row) => ({
        id: String(row.id),
        username: row.username ? String(row.username) : null,
        riskLevel: row.risk_level as SafetyScanLog["riskLevel"],
        riskScore: Number(row.risk_score),
        categoryCode: String(row.category_code),
        hasUrl: Boolean(row.has_url),
        hasImage: Boolean(row.has_image),
        provider: String(row.provider),
        createdAt: new Date(row.created_at).toISOString(),
      }));
    } else {
      const rows = cleanUser
        ? this.sqlite!.prepare(
            `SELECT id, username, risk_level, risk_score, category_code, has_url, has_image, provider, created_at
             FROM safety_scan_logs WHERE username = ? ORDER BY created_at DESC LIMIT 300`
          ).all(cleanUser)
        : this.sqlite!.prepare(
            `SELECT id, username, risk_level, risk_score, category_code, has_url, has_image, provider, created_at
             FROM safety_scan_logs WHERE username IS NULL ORDER BY created_at DESC LIMIT 300`
          ).all();
      relevant = rows.map((row) => ({
        id: String(row.id),
        username: row.username ? String(row.username) : null,
        riskLevel: row.risk_level as SafetyScanLog["riskLevel"],
        riskScore: Number(row.risk_score),
        categoryCode: String(row.category_code),
        hasUrl: Boolean(row.has_url),
        hasImage: Boolean(row.has_image),
        provider: String(row.provider),
        createdAt: String(row.created_at),
      }));
    }

    const byLevel = { low: 0, medium: 0, high: 0, critical: 0, unknown: 0 };
    const topCategories: Record<string, number> = {};
    for (const log of relevant) {
      byLevel[log.riskLevel] = (byLevel[log.riskLevel] || 0) + 1;
      topCategories[log.categoryCode] = (topCategories[log.categoryCode] || 0) + 1;
    }

    return {
      total_scans: relevant.length,
      threats_blocked: byLevel.medium + byLevel.high + byLevel.critical,
      breakdown: byLevel,
      top_categories: topCategories,
      recent_scans: relevant.slice(0, 10),
    };
  }

  async addFeedback(message: string): Promise<void> {
    await this.ensureReady();
    const id = `fb_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const clean = message.slice(0, 500);
    const createdAt = new Date().toISOString();
    if (this.pgPool) {
      await this.pgPool.query("INSERT INTO feedback_entries (id, message, created_at) VALUES ($1, $2, $3)", [
        id,
        clean,
        createdAt,
      ]);
      return;
    }
    this.sqlite!.prepare("INSERT INTO feedback_entries (id, message, created_at) VALUES (?, ?, ?)").run(
      id,
      clean,
      createdAt
    );
  }

  async createCaregiverReview(input: {
    ownerUsername?: string | null;
    familyName: string;
    riskLevel: SafetyScanLog["riskLevel"];
    riskScore: number;
    category: string;
    snippet: string;
  }): Promise<CaregiverReviewRecord & { token: string }> {
    await this.ensureReady();
    const id = `cr_${crypto.randomBytes(16).toString("hex")}`;
    const token = crypto.randomBytes(24).toString("base64url");
    const tokenHash = hashToken(token);
    const createdAt = new Date().toISOString();
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
    const cleanOwner = input.ownerUsername ? input.ownerUsername.toLowerCase() : null;
    const cleanFamily = input.familyName.trim().slice(0, 40);
    const cleanCategory = input.category.trim().slice(0, 64);
    const cleanSnippet = input.snippet.trim().slice(0, 300);
    const cleanScore = Math.max(0, Math.min(100, Math.round(input.riskScore || 0)));

    if (this.pgPool) {
      await this.pgPool.query(
        `INSERT INTO caregiver_reviews
          (id, share_token_hash, owner_username, family_name, risk_level, risk_score, category, snippet, decision, caregiver_note, expires_at, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'pending', '', $9, $10)`,
        [
          id,
          tokenHash,
          cleanOwner,
          cleanFamily,
          input.riskLevel,
          cleanScore,
          cleanCategory,
          cleanSnippet,
          expiresAt,
          createdAt,
        ]
      );
    } else {
      this.sqlite!.prepare(
        `INSERT INTO caregiver_reviews
          (id, share_token_hash, owner_username, family_name, risk_level, risk_score, category, snippet, decision, caregiver_note, expires_at, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'pending', '', ?, ?)`
      ).run(
        id,
        tokenHash,
        cleanOwner,
        cleanFamily,
        input.riskLevel,
        cleanScore,
        cleanCategory,
        cleanSnippet,
        expiresAt,
        createdAt
      );
    }

    return {
      id,
      token,
      familyName: cleanFamily,
      riskLevel: input.riskLevel,
      riskScore: cleanScore,
      category: cleanCategory,
      snippet: cleanSnippet,
      decision: "pending",
      caregiverNote: "",
      decidedAt: null,
      expiresAt,
      createdAt,
    };
  }

  async getCaregiverReviewByToken(token: string): Promise<CaregiverReviewRecord | null> {
    await this.ensureReady();
    if (!token || token.length < 16) return null;
    const tokenHash = hashToken(token);
    const nowIso = new Date().toISOString();

    if (this.pgPool) {
      const r = await this.pgPool.query(
        `SELECT id, family_name, risk_level, risk_score, category, snippet, decision, caregiver_note, decided_at, expires_at, created_at
         FROM caregiver_reviews
         WHERE share_token_hash = $1 AND expires_at > $2`,
        [tokenHash, nowIso]
      );
      const row = r.rows[0];
      if (!row) return null;
      return {
        id: String(row.id),
        familyName: String(row.family_name || ""),
        riskLevel: row.risk_level as SafetyScanLog["riskLevel"],
        riskScore: Number(row.risk_score),
        category: String(row.category),
        snippet: String(row.snippet),
        decision: row.decision as CaregiverDecision,
        caregiverNote: String(row.caregiver_note || ""),
        decidedAt: row.decided_at ? new Date(row.decided_at).toISOString() : null,
        expiresAt: new Date(row.expires_at).toISOString(),
        createdAt: new Date(row.created_at).toISOString(),
      };
    }

    const row = this.sqlite!.prepare(
      `SELECT id, family_name, risk_level, risk_score, category, snippet, decision, caregiver_note, decided_at, expires_at, created_at
       FROM caregiver_reviews
       WHERE share_token_hash = ? AND expires_at > ?`
    ).get(tokenHash, nowIso);
    if (!row) return null;
    return {
      id: String(row.id),
      familyName: String(row.family_name || ""),
      riskLevel: row.risk_level as SafetyScanLog["riskLevel"],
      riskScore: Number(row.risk_score),
      category: String(row.category),
      snippet: String(row.snippet),
      decision: row.decision as CaregiverDecision,
      caregiverNote: String(row.caregiver_note || ""),
      decidedAt: row.decided_at ? String(row.decided_at) : null,
      expiresAt: String(row.expires_at),
      createdAt: String(row.created_at),
    };
  }

  async decideCaregiverReview(
    token: string,
    decision: "safe" | "block",
    caregiverNote = ""
  ): Promise<CaregiverReviewRecord | null> {
    await this.ensureReady();
    if (!token || token.length < 16) return null;
    const tokenHash = hashToken(token);
    const nowIso = new Date().toISOString();
    const cleanNote = caregiverNote.trim().slice(0, 200);

    if (this.pgPool) {
      const r = await this.pgPool.query(
        `UPDATE caregiver_reviews
         SET decision = $1, caregiver_note = $2, decided_at = $3
         WHERE share_token_hash = $4 AND expires_at > $3
         RETURNING id, family_name, risk_level, risk_score, category, snippet, decision, caregiver_note, decided_at, expires_at, created_at`,
        [decision, cleanNote, nowIso, tokenHash]
      );
      const row = r.rows[0];
      if (!row) return null;
      return {
        id: String(row.id),
        familyName: String(row.family_name || ""),
        riskLevel: row.risk_level as SafetyScanLog["riskLevel"],
        riskScore: Number(row.risk_score),
        category: String(row.category),
        snippet: String(row.snippet),
        decision: row.decision as CaregiverDecision,
        caregiverNote: String(row.caregiver_note || ""),
        decidedAt: row.decided_at ? new Date(row.decided_at).toISOString() : null,
        expiresAt: new Date(row.expires_at).toISOString(),
        createdAt: new Date(row.created_at).toISOString(),
      };
    }

    const res = this.sqlite!.prepare(
      `UPDATE caregiver_reviews
       SET decision = ?, caregiver_note = ?, decided_at = ?
       WHERE share_token_hash = ? AND expires_at > ?`
    ).run(decision, cleanNote, nowIso, tokenHash, nowIso);
    if (!res.changes) return null;
    return this.getCaregiverReviewByToken(token);
  }

  async getCaregiverReviewStatuses(reviewIds: string[]): Promise<
    Array<{
      id: string;
      decision: CaregiverDecision;
      caregiverNote: string;
      decidedAt: string | null;
      expiresAt: string;
    }>
  > {
    await this.ensureReady();
    const cleanIds = Array.from(
      new Set(
        reviewIds
          .map((id) => String(id).trim())
          .filter((id) => /^cr_[a-f0-9]{16,64}$/i.test(id))
      )
    ).slice(0, 20);
    if (!cleanIds.length) return [];

    if (this.pgPool) {
      const r = await this.pgPool.query(
        `SELECT id, decision, caregiver_note, decided_at, expires_at
         FROM caregiver_reviews
         WHERE id = ANY($1::text[])`,
        [cleanIds]
      );
      return r.rows.map((row) => ({
        id: String(row.id),
        decision: row.decision as CaregiverDecision,
        caregiverNote: String(row.caregiver_note || ""),
        decidedAt: row.decided_at ? new Date(row.decided_at).toISOString() : null,
        expiresAt: new Date(row.expires_at).toISOString(),
      }));
    }

    const placeholders = cleanIds.map(() => "?").join(", ");
    const rows = this.sqlite!.prepare(
      `SELECT id, decision, caregiver_note, decided_at, expires_at
       FROM caregiver_reviews
       WHERE id IN (${placeholders})`
    ).all(...cleanIds);
    return rows.map((row) => ({
      id: String(row.id),
      decision: row.decision as CaregiverDecision,
      caregiverNote: String(row.caregiver_note || ""),
      decidedAt: row.decided_at ? String(row.decided_at) : null,
      expiresAt: String(row.expires_at),
    }));
  }

  async checkRateLimit(
    key: string,
    limit: number,
    windowMs = 60_000,
    nowMs = Date.now()
  ): Promise<RateLimitResult> {
    await this.ensureReady();
    const cutoff = nowMs - windowMs;

    if (this.pgPool) {
      const client = await this.pgPool.connect();
      try {
        await client.query("BEGIN");
        await client.query("DELETE FROM rate_limit_hits WHERE rate_key = $1 AND hit_at_ms <= $2", [
          key,
          cutoff,
        ]);
        const r = await client.query(
          "SELECT hit_at_ms FROM rate_limit_hits WHERE rate_key = $1 AND hit_at_ms > $2 ORDER BY hit_at_ms ASC",
          [key, cutoff]
        );
        if (r.rows.length >= limit) {
          const oldest = Number(r.rows[0].hit_at_ms);
          const retryAfterSec = Math.max(1, Math.ceil((oldest + windowMs - nowMs) / 1000));
          await client.query("COMMIT");
          return { allowed: false, retryAfterSec };
        }
        await client.query("INSERT INTO rate_limit_hits (rate_key, hit_at_ms) VALUES ($1, $2)", [
          key,
          nowMs,
        ]);
        if (nowMs - this.lastRatePrune > 300_000) {
          this.lastRatePrune = nowMs;
          await client.query("DELETE FROM rate_limit_hits WHERE hit_at_ms <= $1", [cutoff]);
        }
        await client.query("COMMIT");
        return { allowed: true, retryAfterSec: 0 };
      } catch (err) {
        await client.query("ROLLBACK");
        throw err;
      } finally {
        client.release();
      }
    }

    const db = this.sqlite!;
    db.exec("BEGIN");
    try {
      db.prepare("DELETE FROM rate_limit_hits WHERE rate_key = ? AND hit_at_ms <= ?").run(key, cutoff);
      const rows = db
        .prepare("SELECT hit_at_ms FROM rate_limit_hits WHERE rate_key = ? AND hit_at_ms > ? ORDER BY hit_at_ms ASC")
        .all(key, cutoff);
      if (rows.length >= limit) {
        const oldest = Number(rows[0].hit_at_ms);
        const retryAfterSec = Math.max(1, Math.ceil((oldest + windowMs - nowMs) / 1000));
        db.exec("COMMIT");
        return { allowed: false, retryAfterSec };
      }
      db.prepare("INSERT INTO rate_limit_hits (rate_key, hit_at_ms) VALUES (?, ?)").run(key, nowMs);
      if (nowMs - this.lastRatePrune > 300_000) {
        this.lastRatePrune = nowMs;
        db.prepare("DELETE FROM rate_limit_hits WHERE hit_at_ms <= ?").run(cutoff);
      }
      db.exec("COMMIT");
      return { allowed: true, retryAfterSec: 0 };
    } catch (err) {
      db.exec("ROLLBACK");
      throw err;
    }
  }

  async resetRateLimits(): Promise<void> {
    await this.ensureReady();
    if (this.pgPool) {
      await this.pgPool.query("DELETE FROM rate_limit_hits");
      return;
    }
    this.sqlite!.exec("DELETE FROM rate_limit_hits");
  }

  async exportUserData(username: string) {
    const key = username.toLowerCase();
    const [u, progress, consent, report] = await Promise.all([
      this.getUser(key),
      this.getProgress(key),
      this.getConsent(`user:${key}`),
      this.getSafetyReport(key),
    ]);
    return {
      export_version: 2,
      exported_at: new Date().toISOString(),
      account: u
        ? {
            username: u.username,
            display_name: u.displayName,
            created_at: u.createdAt,
          }
        : {},
      progress,
      consent,
      safety_summary: report,
    };
  }

  async createBackupSnapshot(): Promise<BackupVerificationResult> {
    await this.ensureReady();
    const backupDir = path.join(path.dirname(this.sqlitePath), "backups");
    await fs.promises.mkdir(backupDir, { recursive: true });
    const stamp = new Date().toISOString().replace(/[:.]/g, "-");
    const target = path.join(backupDir, `silverclick-backup-${stamp}.json`);

    let usersMap: Record<string, StoredUser> = {};
    let progressMap: Record<string, ProgressRecord> = {};
    let consentsMap: Record<string, ConsentRecord> = {};
    let safetyLogs: SafetyScanLog[] = [];
    let feedback: FeedbackEntry[] = [];

    if (this.pgPool) {
      const [uRows, pRows, cRows, sRows, fRows] = await Promise.all([
        this.pgPool.query("SELECT id, username, display_name, password_hash, created_at FROM users"),
        this.pgPool.query(
          "SELECT u.username, p.scores, p.practice_count, p.completed_practices, p.history, p.preferred_lang, p.updated_at FROM user_progress p JOIN users u ON u.id = p.user_id"
        ),
        this.pgPool.query(
          "SELECT subject_key, analytics_opt_in, voice_ai_opt_in, remote_lookup_opt_in, updated_at FROM consent_records"
        ),
        this.pgPool.query(
          "SELECT id, username, risk_level, risk_score, category_code, has_url, has_image, provider, created_at FROM safety_scan_logs ORDER BY created_at DESC LIMIT 300"
        ),
        this.pgPool.query("SELECT id, message, created_at FROM feedback_entries ORDER BY created_at DESC LIMIT 200"),
      ]);
      for (const r of uRows.rows) {
        usersMap[String(r.username)] = {
          username: String(r.username),
          displayName: String(r.display_name),
          passwordHash: String(r.password_hash),
          createdAt: new Date(r.created_at).toISOString(),
        };
      }
      for (const r of pRows.rows) {
        progressMap[String(r.username)] = {
          scores: (r.scores || {}) as Record<string, number>,
          practice_count: Number(r.practice_count || 0),
          completed_practices: Array.isArray(r.completed_practices) ? r.completed_practices : [],
          history: Array.isArray(r.history) ? r.history : [],
          preferred_lang: r.preferred_lang || undefined,
          updatedAt: r.updated_at ? new Date(r.updated_at).toISOString() : undefined,
        };
      }
      for (const r of cRows.rows) {
        consentsMap[String(r.subject_key)] = {
          analyticsOptIn: Boolean(r.analytics_opt_in),
          voiceAiOptIn: Boolean(r.voice_ai_opt_in),
          remoteLookupOptIn: Boolean(r.remote_lookup_opt_in),
          updatedAt: new Date(r.updated_at).toISOString(),
        };
      }
      safetyLogs = sRows.rows.map((r) => ({
        id: String(r.id),
        username: r.username ? String(r.username) : null,
        riskLevel: r.risk_level as SafetyScanLog["riskLevel"],
        riskScore: Number(r.risk_score),
        categoryCode: String(r.category_code),
        hasUrl: Boolean(r.has_url),
        hasImage: Boolean(r.has_image),
        provider: String(r.provider),
        createdAt: new Date(r.created_at).toISOString(),
      }));
      feedback = fRows.rows.map((r) => ({
        id: String(r.id),
        message: String(r.message),
        createdAt: new Date(r.created_at).toISOString(),
      }));
    } else {
      const db = this.sqlite!;
      for (const r of db.prepare("SELECT username, display_name, password_hash, created_at FROM users").all()) {
        usersMap[String(r.username)] = {
          username: String(r.username),
          displayName: String(r.display_name),
          passwordHash: String(r.password_hash),
          createdAt: String(r.created_at),
        };
      }
      for (const r of db
        .prepare(
          "SELECT username, scores_json, practice_count, completed_practices_json, history_json, preferred_lang, updated_at FROM user_progress"
        )
        .all()) {
        progressMap[String(r.username)] = {
          scores: JSON.parse(String(r.scores_json || "{}")),
          practice_count: Number(r.practice_count || 0),
          completed_practices: JSON.parse(String(r.completed_practices_json || "[]")),
          history: JSON.parse(String(r.history_json || "[]")),
          preferred_lang: (r.preferred_lang as ProgressRecord["preferred_lang"]) || undefined,
          updatedAt: r.updated_at ? String(r.updated_at) : undefined,
        };
      }
      for (const r of db
        .prepare(
          "SELECT subject_key, analytics_opt_in, voice_ai_opt_in, remote_lookup_opt_in, updated_at FROM consent_records"
        )
        .all()) {
        consentsMap[String(r.subject_key)] = {
          analyticsOptIn: Boolean(r.analytics_opt_in),
          voiceAiOptIn: Boolean(r.voice_ai_opt_in),
          remoteLookupOptIn: Boolean(r.remote_lookup_opt_in),
          updatedAt: String(r.updated_at),
        };
      }
      safetyLogs = db
        .prepare(
          "SELECT id, username, risk_level, risk_score, category_code, has_url, has_image, provider, created_at FROM safety_scan_logs ORDER BY created_at DESC LIMIT 300"
        )
        .all()
        .map((r) => ({
          id: String(r.id),
          username: r.username ? String(r.username) : null,
          riskLevel: r.risk_level as SafetyScanLog["riskLevel"],
          riskScore: Number(r.risk_score),
          categoryCode: String(r.category_code),
          hasUrl: Boolean(r.has_url),
          hasImage: Boolean(r.has_image),
          provider: String(r.provider),
          createdAt: String(r.created_at),
        }));
      feedback = db
        .prepare("SELECT id, message, created_at FROM feedback_entries ORDER BY created_at DESC LIMIT 200")
        .all()
        .map((r) => ({
          id: String(r.id),
          message: String(r.message),
          createdAt: String(r.created_at),
        }));
    }

    const payload = JSON.stringify(
      { users: usersMap, progress: progressMap, consents: consentsMap, safetyLogs, feedback },
      null,
      2
    );
    const sha256 = crypto.createHash("sha256").update(payload).digest("hex");
    await fs.promises.writeFile(target, payload, "utf8");

    const files = (await fs.promises.readdir(backupDir))
      .filter((f) => f.startsWith("silverclick-backup-") && f.endsWith(".json"))
      .sort();
    if (files.length > 10) {
      for (const old of files.slice(0, files.length - 10)) {
        await fs.promises.unlink(path.join(backupDir, old)).catch(() => {});
      }
    }

    this.lastBackupAt = new Date().toISOString();
    return this.verifyBackupIntegrity(target, sha256);
  }

  async verifyBackupIntegrity(
    backupFile: string,
    expectedSha256?: string
  ): Promise<BackupVerificationResult> {
    const raw = await fs.promises.readFile(backupFile, "utf8");
    const actualSha = crypto.createHash("sha256").update(raw).digest("hex");
    const parsed = JSON.parse(raw) as LegacyJsonSchema;
    const validStructure =
      Boolean(parsed) &&
      typeof parsed.users === "object" &&
      typeof parsed.progress === "object" &&
      typeof parsed.consents === "object" &&
      Array.isArray(parsed.safetyLogs);
    const shaMatches = !expectedSha256 || expectedSha256 === actualSha;
    return {
      ok: Boolean(validStructure && shaMatches),
      file: path.basename(backupFile),
      sha256: actualSha,
      usersCount: Object.keys(parsed.users || {}).length,
      safetyLogsCount: Array.isArray(parsed.safetyLogs) ? parsed.safetyLogs.length : 0,
      createdAt: new Date().toISOString(),
    };
  }

  private makeTranslationCacheKey(targetLangBase: string, sourceText: string): string {
    return crypto
      .createHash("sha256")
      .update(`${targetLangBase.trim().toLowerCase()}::${sourceText}`)
      .digest("hex");
  }

  async getCachedTranslations(targetLangBase: string, sourceTexts: string[]): Promise<Map<string, string>> {
    await this.ensureReady();
    const out = new Map<string, string>();
    const cleanLang = targetLangBase.trim().toLowerCase().slice(0, 16);
    const unique = Array.from(new Set(sourceTexts.map((s) => s.trim()).filter(Boolean)));
    if (!cleanLang || unique.length === 0) return out;

    const keyToSource = new Map<string, string>();
    const keys: string[] = [];
    for (const src of unique) {
      const k = this.makeTranslationCacheKey(cleanLang, src);
      keyToSource.set(k, src);
      keys.push(k);
    }

    if (this.pgPool) {
      const r = await this.pgPool.query(
        `SELECT cache_key, source_text, translated_text
         FROM translation_cache
         WHERE cache_key = ANY($1::text[]) AND target_lang = $2`,
        [keys, cleanLang]
      );
      for (const row of r.rows) {
        const src = String(row.source_text || "");
        const tr = String(row.translated_text || "");
        if (src && tr && keyToSource.get(String(row.cache_key)) === src) {
          out.set(src, tr);
        }
      }
      return out;
    }

    const db = this.sqlite!;
    const placeholders = keys.map(() => "?").join(", ");
    const rows = db
      .prepare(
        `SELECT cache_key, source_text, translated_text
         FROM translation_cache
         WHERE cache_key IN (${placeholders}) AND target_lang = ?`
      )
      .all(...keys, cleanLang);
    for (const row of rows) {
      const src = String(row.source_text || "");
      const tr = String(row.translated_text || "");
      if (src && tr && keyToSource.get(String(row.cache_key)) === src) {
        out.set(src, tr);
      }
    }
    return out;
  }

  async saveCachedTranslations(
    targetLangBase: string,
    items: Array<{ source: string; translated: string }>
  ): Promise<void> {
    await this.ensureReady();
    const cleanLang = targetLangBase.trim().toLowerCase().slice(0, 16);
    const cleanItems = items
      .map((it) => ({
        source: String(it.source || "").trim(),
        translated: String(it.translated || "").trim(),
      }))
      .filter((it) => it.source.length > 0 && it.translated.length > 0);
    if (!cleanLang || cleanItems.length === 0) return;

    const nowIso = new Date().toISOString();
    if (this.pgPool) {
      for (const it of cleanItems) {
        const key = this.makeTranslationCacheKey(cleanLang, it.source);
        await this.pgPool.query(
          `INSERT INTO translation_cache (cache_key, target_lang, source_text, translated_text, updated_at)
           VALUES ($1, $2, $3, $4, $5)
           ON CONFLICT (cache_key) DO UPDATE SET
             translated_text = EXCLUDED.translated_text,
             updated_at = EXCLUDED.updated_at`,
          [key, cleanLang, it.source, it.translated, nowIso]
        );
      }
      return;
    }

    const db = this.sqlite!;
    db.exec("BEGIN");
    try {
      const stmt = db.prepare(
        `INSERT INTO translation_cache (cache_key, target_lang, source_text, translated_text, updated_at)
         VALUES (?, ?, ?, ?, ?)
         ON CONFLICT (cache_key) DO UPDATE SET
           translated_text = excluded.translated_text,
           updated_at = excluded.updated_at`
      );
      for (const it of cleanItems) {
        const key = this.makeTranslationCacheKey(cleanLang, it.source);
        stmt.run(key, cleanLang, it.source, it.translated, nowIso);
      }
      db.exec("COMMIT");
    } catch (err) {
      db.exec("ROLLBACK");
      throw err;
    }
  }
}

export const store = new SilverClickStore();

export function createIsolatedStoreForTest(filePath: string): SilverClickStore {
  return new SilverClickStore(filePath, true);
}

if (process.env.SILVERCLICK_NO_LISTEN !== "1") {
  const backupInterval = setInterval(() => {
    store.createBackupSnapshot().catch(() => {});
  }, 6 * 60 * 60 * 1000);
  backupInterval.unref();
}
