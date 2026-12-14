-- SkillSwap Phase 2 Schema Upgrade: Isolated Demo Workspaces & Transactional Invariants
-- Upgrades tables to support per-visitor isolated workspaces, slot release on cancellation,
-- atomic D1 batch booking/cancellation/completion/rating, and clean workspace resets.

PRAGMA foreign_keys = OFF;

DROP TABLE IF EXISTS ratings;
DROP TABLE IF EXISTS wallet_entries;
DROP TABLE IF EXISTS slot_reservations;
DROP TABLE IF EXISTS bookings;
DROP TABLE IF EXISTS slots;
DROP TABLE IF EXISTS offers;
DROP TABLE IF EXISTS members;
DROP TABLE IF EXISTS workspaces;

PRAGMA foreign_keys = ON;

CREATE TABLE workspaces (
  id TEXT PRIMARY KEY,
  active_member_id TEXT NOT NULL DEFAULT 'mem_ananya',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);

CREATE TABLE members (
  workspace_id TEXT NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  id TEXT NOT NULL,
  handle TEXT NOT NULL,
  name TEXT NOT NULL,
  department TEXT NOT NULL,
  year_label TEXT NOT NULL,
  bio TEXT NOT NULL,
  avatar_code TEXT NOT NULL,
  accent_color TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  PRIMARY KEY (workspace_id, id),
  UNIQUE (workspace_id, handle)
);

CREATE TABLE offers (
  workspace_id TEXT NOT NULL,
  id TEXT NOT NULL,
  serial_code TEXT NOT NULL,
  mentor_id TEXT NOT NULL,
  title TEXT NOT NULL,
  summary TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('Systems', 'Design', 'Data', 'Languages', 'Music', 'Craft')),
  level TEXT NOT NULL CHECK (level IN ('Beginner', 'Intermediate', 'Advanced')),
  duration_minutes INTEGER NOT NULL CHECK (duration_minutes IN (30, 60)),
  credit_cost INTEGER NOT NULL CHECK (credit_cost BETWEEN 1 AND 5),
  is_featured INTEGER NOT NULL DEFAULT 0 CHECK (is_featured IN (0, 1)),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'paused', 'archived')),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  PRIMARY KEY (workspace_id, id),
  UNIQUE (workspace_id, serial_code),
  FOREIGN KEY (workspace_id, mentor_id) REFERENCES members(workspace_id, id) ON DELETE CASCADE
);

CREATE TABLE slots (
  workspace_id TEXT NOT NULL,
  id TEXT NOT NULL,
  offer_id TEXT NOT NULL,
  starts_at TEXT NOT NULL,
  ends_at TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'reserved', 'booked', 'cancelled')),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  PRIMARY KEY (workspace_id, id),
  UNIQUE (workspace_id, offer_id, starts_at),
  CHECK (ends_at > starts_at),
  FOREIGN KEY (workspace_id, offer_id) REFERENCES offers(workspace_id, id) ON DELETE CASCADE
);

CREATE TABLE bookings (
  workspace_id TEXT NOT NULL,
  id TEXT NOT NULL,
  booking_code TEXT NOT NULL,
  offer_id TEXT NOT NULL,
  slot_id TEXT NOT NULL,
  mentor_id TEXT NOT NULL,
  learner_id TEXT NOT NULL,
  credit_cost INTEGER NOT NULL CHECK (credit_cost BETWEEN 1 AND 5),
  status TEXT NOT NULL DEFAULT 'booked' CHECK (status IN ('booked', 'completed', 'cancelled')),
  note TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  PRIMARY KEY (workspace_id, id),
  UNIQUE (workspace_id, booking_code),
  CHECK (mentor_id <> learner_id),
  FOREIGN KEY (workspace_id, offer_id) REFERENCES offers(workspace_id, id) ON DELETE RESTRICT,
  FOREIGN KEY (workspace_id, slot_id) REFERENCES slots(workspace_id, id) ON DELETE RESTRICT,
  FOREIGN KEY (workspace_id, mentor_id) REFERENCES members(workspace_id, id) ON DELETE RESTRICT,
  FOREIGN KEY (workspace_id, learner_id) REFERENCES members(workspace_id, id) ON DELETE RESTRICT
);

CREATE TABLE slot_reservations (
  workspace_id TEXT NOT NULL,
  id TEXT NOT NULL,
  slot_id TEXT NOT NULL,
  member_id TEXT NOT NULL,
  booking_id TEXT,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  PRIMARY KEY (workspace_id, id),
  UNIQUE (workspace_id, slot_id),
  FOREIGN KEY (workspace_id, slot_id) REFERENCES slots(workspace_id, id) ON DELETE CASCADE,
  FOREIGN KEY (workspace_id, member_id) REFERENCES members(workspace_id, id) ON DELETE CASCADE,
  FOREIGN KEY (workspace_id, booking_id) REFERENCES bookings(workspace_id, id) ON DELETE SET NULL
);

CREATE TABLE wallet_entries (
  workspace_id TEXT NOT NULL,
  id TEXT NOT NULL,
  entry_code TEXT NOT NULL,
  member_id TEXT NOT NULL,
  booking_id TEXT,
  category TEXT NOT NULL CHECK (category IN ('initial_grant', 'booking_debit', 'booking_refund', 'teaching_credit', 'adjustment')),
  amount_credits INTEGER NOT NULL CHECK (amount_credits <> 0 OR category = 'booking_refund'),
  note TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  PRIMARY KEY (workspace_id, id),
  UNIQUE (workspace_id, entry_code),
  FOREIGN KEY (workspace_id, member_id) REFERENCES members(workspace_id, id) ON DELETE CASCADE,
  FOREIGN KEY (workspace_id, booking_id) REFERENCES bookings(workspace_id, id) ON DELETE SET NULL
);

CREATE TABLE ratings (
  workspace_id TEXT NOT NULL,
  id TEXT NOT NULL,
  offer_id TEXT NOT NULL,
  booking_id TEXT,
  rater_id TEXT NOT NULL,
  score INTEGER NOT NULL CHECK (score BETWEEN 1 AND 5),
  comment TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  PRIMARY KEY (workspace_id, id),
  FOREIGN KEY (workspace_id, offer_id) REFERENCES offers(workspace_id, id) ON DELETE CASCADE,
  FOREIGN KEY (workspace_id, booking_id) REFERENCES bookings(workspace_id, id) ON DELETE SET NULL,
  FOREIGN KEY (workspace_id, rater_id) REFERENCES members(workspace_id, id) ON DELETE CASCADE
);

-- Indexes & Partial Unique Constraints for Phase 2 Concurrency Safety
CREATE INDEX idx_offers_ws_mentor ON offers(workspace_id, mentor_id);
CREATE INDEX idx_offers_ws_cat_lvl ON offers(workspace_id, category, level);
CREATE INDEX idx_offers_ws_feat_status ON offers(workspace_id, is_featured, status);

CREATE INDEX idx_slots_ws_offer_status_start ON slots(workspace_id, offer_id, status, starts_at);

CREATE INDEX idx_bookings_ws_learner_status ON bookings(workspace_id, learner_id, status);
CREATE INDEX idx_bookings_ws_mentor_status ON bookings(workspace_id, mentor_id, status);
CREATE INDEX idx_bookings_ws_offer ON bookings(workspace_id, offer_id);
-- Only ONE active (booked or completed) booking per slot; cancelled bookings release the slot
CREATE UNIQUE INDEX uq_bookings_active_slot
  ON bookings(workspace_id, slot_id)
  WHERE status IN ('booked', 'completed');

CREATE INDEX idx_slot_res_ws_member ON slot_reservations(workspace_id, member_id);
CREATE UNIQUE INDEX uq_slot_res_booking
  ON slot_reservations(workspace_id, booking_id)
  WHERE booking_id IS NOT NULL;

CREATE INDEX idx_wallet_ws_member_created ON wallet_entries(workspace_id, member_id, created_at DESC);
CREATE UNIQUE INDEX uq_wallet_initial_grant
  ON wallet_entries(workspace_id, member_id)
  WHERE category = 'initial_grant';
CREATE UNIQUE INDEX uq_wallet_booking_category
  ON wallet_entries(workspace_id, booking_id, category, member_id)
  WHERE booking_id IS NOT NULL;

CREATE INDEX idx_ratings_ws_offer ON ratings(workspace_id, offer_id);
CREATE UNIQUE INDEX uq_ratings_booking
  ON ratings(workspace_id, booking_id)
  WHERE booking_id IS NOT NULL;
