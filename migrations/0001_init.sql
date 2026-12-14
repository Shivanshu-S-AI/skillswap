-- SkillSwap Phase 1 & Phase 2 Complete Relational Schema for Cloudflare D1 (SQLite)
-- Designed for atomic D1 DB.batch(...) mutations and database-enforced invariants.

PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS members (
  id TEXT PRIMARY KEY,
  handle TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  department TEXT NOT NULL,
  year_label TEXT NOT NULL,
  bio TEXT NOT NULL,
  avatar_code TEXT NOT NULL,
  accent_color TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);

CREATE TABLE IF NOT EXISTS offers (
  id TEXT PRIMARY KEY,
  serial_code TEXT NOT NULL UNIQUE,
  mentor_id TEXT NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  summary TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('Systems', 'Design', 'Data', 'Languages', 'Music', 'Craft')),
  level TEXT NOT NULL CHECK (level IN ('Beginner', 'Intermediate', 'Advanced')),
  duration_minutes INTEGER NOT NULL CHECK (duration_minutes IN (30, 60)),
  credit_cost INTEGER NOT NULL CHECK (credit_cost BETWEEN 1 AND 5),
  is_featured INTEGER NOT NULL DEFAULT 0 CHECK (is_featured IN (0, 1)),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'paused', 'archived')),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);

CREATE TABLE IF NOT EXISTS slots (
  id TEXT PRIMARY KEY,
  offer_id TEXT NOT NULL REFERENCES offers(id) ON DELETE CASCADE,
  starts_at TEXT NOT NULL,
  ends_at TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'reserved', 'booked', 'cancelled')),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  UNIQUE (offer_id, starts_at),
  CHECK (ends_at > starts_at)
);

CREATE TABLE IF NOT EXISTS bookings (
  id TEXT PRIMARY KEY,
  booking_code TEXT NOT NULL UNIQUE,
  offer_id TEXT NOT NULL REFERENCES offers(id) ON DELETE RESTRICT,
  slot_id TEXT NOT NULL UNIQUE REFERENCES slots(id) ON DELETE RESTRICT,
  mentor_id TEXT NOT NULL REFERENCES members(id) ON DELETE RESTRICT,
  learner_id TEXT NOT NULL REFERENCES members(id) ON DELETE RESTRICT,
  credit_cost INTEGER NOT NULL CHECK (credit_cost BETWEEN 1 AND 5),
  status TEXT NOT NULL DEFAULT 'upcoming' CHECK (status IN ('upcoming', 'completed', 'cancelled')),
  note TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  CHECK (mentor_id <> learner_id)
);

CREATE TABLE IF NOT EXISTS slot_reservations (
  id TEXT PRIMARY KEY,
  slot_id TEXT NOT NULL UNIQUE REFERENCES slots(id) ON DELETE CASCADE,
  member_id TEXT NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  booking_id TEXT UNIQUE REFERENCES bookings(id) ON DELETE SET NULL,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);

CREATE TABLE IF NOT EXISTS wallet_entries (
  id TEXT PRIMARY KEY,
  entry_code TEXT NOT NULL UNIQUE,
  member_id TEXT NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  booking_id TEXT REFERENCES bookings(id) ON DELETE SET NULL,
  category TEXT NOT NULL CHECK (category IN ('initial_grant', 'booking_debit', 'booking_refund', 'teaching_credit', 'adjustment')),
  amount_credits INTEGER NOT NULL CHECK (amount_credits <> 0),
  note TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);

CREATE TABLE IF NOT EXISTS ratings (
  id TEXT PRIMARY KEY,
  offer_id TEXT NOT NULL REFERENCES offers(id) ON DELETE CASCADE,
  booking_id TEXT UNIQUE REFERENCES bookings(id) ON DELETE SET NULL,
  rater_id TEXT NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  score INTEGER NOT NULL CHECK (score BETWEEN 1 AND 5),
  comment TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);

-- Indexes for fast marketplace queries, ledger calculations, and Phase 2 atomic operations
CREATE INDEX IF NOT EXISTS idx_offers_mentor_id ON offers(mentor_id);
CREATE INDEX IF NOT EXISTS idx_offers_category_level ON offers(category, level);
CREATE INDEX IF NOT EXISTS idx_offers_featured_status ON offers(is_featured, status);

CREATE INDEX IF NOT EXISTS idx_slots_offer_status_start ON slots(offer_id, status, starts_at);

CREATE INDEX IF NOT EXISTS idx_bookings_learner_status ON bookings(learner_id, status);
CREATE INDEX IF NOT EXISTS idx_bookings_mentor_status ON bookings(mentor_id, status);
CREATE INDEX IF NOT EXISTS idx_bookings_offer_id ON bookings(offer_id);

CREATE INDEX IF NOT EXISTS idx_slot_reservations_member ON slot_reservations(member_id);
CREATE INDEX IF NOT EXISTS idx_slot_reservations_expires ON slot_reservations(expires_at);

CREATE INDEX IF NOT EXISTS idx_wallet_entries_member_created ON wallet_entries(member_id, created_at DESC);
CREATE UNIQUE INDEX IF NOT EXISTS idx_wallet_entries_initial_grant
  ON wallet_entries(member_id)
  WHERE category = 'initial_grant';
CREATE UNIQUE INDEX IF NOT EXISTS idx_wallet_entries_booking_category
  ON wallet_entries(booking_id, category, member_id)
  WHERE booking_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_ratings_offer_id ON ratings(offer_id);
CREATE INDEX IF NOT EXISTS idx_ratings_rater_id ON ratings(rater_id);
