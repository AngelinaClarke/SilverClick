-- SilverClick PostgreSQL Production Migration Schema (001_init.sql)
-- Compatible with PostgreSQL 14+ / Cloud SQL for PostgreSQL.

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
