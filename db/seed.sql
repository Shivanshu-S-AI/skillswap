-- SkillSwap Phase 2 Idempotent Seed Script (seeds the 'default' workspace)
-- New browser visitors automatically receive isolated cloned workspaces seeded via the Worker.

PRAGMA foreign_keys = ON;

INSERT OR IGNORE INTO workspaces (id, active_member_id) VALUES ('default', 'mem_ananya');

INSERT OR IGNORE INTO members (workspace_id, id, handle, name, department, year_label, bio, avatar_code, accent_color, created_at) VALUES
  ('default', 'mem_ananya', 'ananya.rao', 'Ananya Rao', 'Computer Science', 'Year 4', 'Distributed systems, Rust memory models, and technical writing.', 'AR', '#6E2332', '2026-12-01T08:00:00Z'),
  ('default', 'mem_dev', 'dev.kulkarni', 'Dev Kulkarni', 'Visual Design', 'Year 3', 'Swiss grid systems, print typography, and editorial bookbinding.', 'DK', '#1F5B4C', '2026-12-01T08:05:00Z'),
  ('default', 'mem_meera', 'meera.sen', 'Meera Sen', 'Applied Statistics', 'Year 4', 'Bayesian inference, SQL query tuning, and clear chart design.', 'MS', '#9A6B1E', '2026-12-01T08:10:00Z'),
  ('default', 'mem_rohan', 'rohan.verma', 'Rohan Verma', 'Mechanical Lab', 'Year 3', 'CAD assemblies, analog synth patching, and acoustic guitar.', 'RV', '#334155', '2026-12-01T08:15:00Z'),
  ('default', 'mem_kabir', 'kabir.nair', 'Kabir Nair', 'Modern Languages', 'Year 2', 'Conversational Japanese, German syntax, and darkroom photography.', 'KN', '#B43C1D', '2026-12-01T08:20:00Z');

INSERT OR IGNORE INTO wallet_entries (workspace_id, id, entry_code, member_id, booking_id, category, amount_credits, note, created_at) VALUES
  ('default', 'we_init_ananya', 'TX-0001', 'mem_ananya', NULL, 'initial_grant', 10, 'Initial campus exchange grant', '2026-12-01T08:00:00Z'),
  ('default', 'we_init_dev',    'TX-0002', 'mem_dev',    NULL, 'initial_grant', 10, 'Initial campus exchange grant', '2026-12-01T08:05:00Z'),
  ('default', 'we_init_meera',  'TX-0003', 'mem_meera',  NULL, 'initial_grant', 10, 'Initial campus exchange grant', '2026-12-01T08:10:00Z'),
  ('default', 'we_init_rohan',  'TX-0004', 'mem_rohan',  NULL, 'initial_grant', 10, 'Initial campus exchange grant', '2026-12-01T08:15:00Z'),
  ('default', 'we_init_kabir',  'TX-0005', 'mem_kabir',  NULL, 'initial_grant', 10, 'Initial campus exchange grant', '2026-12-01T08:20:00Z');

INSERT OR IGNORE INTO offers (workspace_id, id, serial_code, mentor_id, title, summary, category, level, duration_minutes, credit_cost, is_featured, status, created_at) VALUES
  ('default', 'off_01', 'EX-101', 'mem_ananya', 'Rust Ownership & Lifetimes Lab', 'Live borrow-checker debugging with real struct lifetimes.', 'Systems', 'Intermediate', 60, 4, 1, 'active', '2026-12-02T09:00:00Z'),
  ('default', 'off_02', 'EX-102', 'mem_dev',    'Swiss Editorial Grid Systems', 'Construct modular 12-column print and web layouts.', 'Design', 'Intermediate', 60, 3, 1, 'active', '2026-12-02T09:15:00Z'),
  ('default', 'off_03', 'EX-103', 'mem_meera',  'SQLite & D1 Query Profiling', 'Read EXPLAIN plans and design covering indexes.', 'Data', 'Advanced', 60, 5, 1, 'active', '2026-12-02T09:30:00Z'),
  ('default', 'off_04', 'EX-104', 'mem_rohan',  'Fingerstyle Guitar Voicings', 'Open tunings, alternating bass, and clean right-hand timing.', 'Music', 'Beginner', 30, 2, 0, 'active', '2026-12-02T09:45:00Z'),
  ('default', 'off_05', 'EX-105', 'mem_kabir',  'Spoken Japanese Pitch & Drill', '30-minute rapid dialogue and pitch accent correction.', 'Languages', 'Beginner', 30, 1, 1, 'active', '2026-12-02T10:00:00Z'),
  ('default', 'off_06', 'EX-106', 'mem_dev',    'Hand-Sewn Pamphlet Binding', 'Fold, pierce, and stitch archival paper signatures.', 'Craft', 'Beginner', 60, 2, 0, 'active', '2026-12-02T10:15:00Z'),
  ('default', 'off_07', 'EX-107', 'mem_ananya', 'Linux Shell & Tmux Workflows', 'Fast terminal navigation, pipelines, and session layouts.', 'Systems', 'Beginner', 30, 2, 0, 'active', '2026-12-02T10:30:00Z'),
  ('default', 'off_08', 'EX-108', 'mem_meera',  'Statistical Chart Critique', 'Remove visual clutter and pick exact encodings for data.', 'Data', 'Intermediate', 30, 3, 0, 'active', '2026-12-02T10:45:00Z'),
  ('default', 'off_09', 'EX-109', 'mem_rohan',  'Parametric CAD Tolerances', 'Constraint sketches and print-ready mechanical clearances.', 'Craft', 'Intermediate', 60, 4, 0, 'active', '2026-12-02T11:00:00Z'),
  ('default', 'off_10', 'EX-110', 'mem_kabir',  'German Academic Reading Clinic', 'Parse dense clause structure and compound nouns cleanly.', 'Languages', 'Advanced', 60, 3, 0, 'active', '2026-12-02T11:15:00Z'),
  ('default', 'off_11', 'EX-111', 'mem_dev',    'Variable Type Pairing Studio', 'Balance serif display faces with tabular mono data.', 'Design', 'Advanced', 60, 4, 0, 'active', '2026-12-02T11:30:00Z'),
  ('default', 'off_12', 'EX-112', 'mem_rohan',  'Modular Synth Subtractive Patching', 'Oscillators, envelopes, and filter modulation from scratch.', 'Music', 'Intermediate', 60, 3, 0, 'active', '2026-12-02T11:45:00Z'),
  ('default', 'off_13', 'EX-113', 'mem_ananya', 'Distributed Consensus in Practice', 'Raft log replication failure modes and leader election.', 'Systems', 'Advanced', 60, 5, 0, 'active', '2026-12-02T12:00:00Z'),
  ('default', 'off_14', 'EX-114', 'mem_kabir',  '35mm Black & White Darkroom Print', 'Test strips, contrast filters, and archival washing.', 'Design', 'Beginner', 30, 1, 0, 'active', '2026-12-02T12:15:00Z');

INSERT OR IGNORE INTO slots (workspace_id, id, offer_id, starts_at, ends_at, status) VALUES
  ('default', 'sl_01_1', 'off_01', strftime('%Y-%m-%dT%H:%M:00Z', 'now', '+1 day', 'start of day', '+10 hours'), strftime('%Y-%m-%dT%H:%M:00Z', 'now', '+1 day', 'start of day', '+11 hours'), 'open'),
  ('default', 'sl_01_2', 'off_01', strftime('%Y-%m-%dT%H:%M:00Z', 'now', '+2 days', 'start of day', '+14 hours'), strftime('%Y-%m-%dT%H:%M:00Z', 'now', '+2 days', 'start of day', '+15 hours'), 'open'),
  ('default', 'sl_01_3', 'off_01', strftime('%Y-%m-%dT%H:%M:00Z', 'now', '+4 days', 'start of day', '+16 hours'), strftime('%Y-%m-%dT%H:%M:00Z', 'now', '+4 days', 'start of day', '+17 hours'), 'open'),
  ('default', 'sl_01_4', 'off_01', strftime('%Y-%m-%dT%H:%M:00Z', 'now', '+6 days', 'start of day', '+11 hours'), strftime('%Y-%m-%dT%H:%M:00Z', 'now', '+6 days', 'start of day', '+12 hours'), 'open'),
  ('default', 'sl_02_1', 'off_02', strftime('%Y-%m-%dT%H:%M:00Z', 'now', '+1 day', 'start of day', '+13 hours'), strftime('%Y-%m-%dT%H:%M:00Z', 'now', '+1 day', 'start of day', '+14 hours'), 'open'),
  ('default', 'sl_02_2', 'off_02', strftime('%Y-%m-%dT%H:%M:00Z', 'now', '+3 days', 'start of day', '+15 hours'), strftime('%Y-%m-%dT%H:%M:00Z', 'now', '+3 days', 'start of day', '+16 hours'), 'open'),
  ('default', 'sl_02_3', 'off_02', strftime('%Y-%m-%dT%H:%M:00Z', 'now', '+5 days', 'start of day', '+10 hours'), strftime('%Y-%m-%dT%H:%M:00Z', 'now', '+5 days', 'start of day', '+11 hours'), 'open'),
  ('default', 'sl_03_1', 'off_03', strftime('%Y-%m-%dT%H:%M:00Z', 'now', '+2 days', 'start of day', '+11 hours'), strftime('%Y-%m-%dT%H:%M:00Z', 'now', '+2 days', 'start of day', '+12 hours'), 'open'),
  ('default', 'sl_03_2', 'off_03', strftime('%Y-%m-%dT%H:%M:00Z', 'now', '+5 days', 'start of day', '+17 hours'), strftime('%Y-%m-%dT%H:%M:00Z', 'now', '+5 days', 'start of day', '+18 hours'), 'open'),
  ('default', 'sl_04_1', 'off_04', strftime('%Y-%m-%dT%H:%M:00Z', 'now', '+1 day', 'start of day', '+16 hours'), strftime('%Y-%m-%dT%H:%M:00Z', 'now', '+1 day', 'start of day', '+16 hours', '+30 minutes'), 'open'),
  ('default', 'sl_04_2', 'off_04', strftime('%Y-%m-%dT%H:%M:00Z', 'now', '+2 days', 'start of day', '+17 hours'), strftime('%Y-%m-%dT%H:%M:00Z', 'now', '+2 days', 'start of day', '+17 hours', '+30 minutes'), 'open'),
  ('default', 'sl_04_3', 'off_04', strftime('%Y-%m-%dT%H:%M:00Z', 'now', '+4 days', 'start of day', '+18 hours'), strftime('%Y-%m-%dT%H:%M:00Z', 'now', '+4 days', 'start of day', '+18 hours', '+30 minutes'), 'open'),
  ('default', 'sl_04_4', 'off_04', strftime('%Y-%m-%dT%H:%M:00Z', 'now', '+6 days', 'start of day', '+15 hours'), strftime('%Y-%m-%dT%H:%M:00Z', 'now', '+6 days', 'start of day', '+15 hours', '+30 minutes'), 'open'),
  ('default', 'sl_05_1', 'off_05', strftime('%Y-%m-%dT%H:%M:00Z', 'now', '+1 day', 'start of day', '+9 hours'), strftime('%Y-%m-%dT%H:%M:00Z', 'now', '+1 day', 'start of day', '+9 hours', '+30 minutes'), 'open'),
  ('default', 'sl_05_2', 'off_05', strftime('%Y-%m-%dT%H:%M:00Z', 'now', '+2 days', 'start of day', '+9 hours', '+30 minutes'), strftime('%Y-%m-%dT%H:%M:00Z', 'now', '+2 days', 'start of day', '+10 hours'), 'open'),
  ('default', 'sl_05_3', 'off_05', strftime('%Y-%m-%dT%H:%M:00Z', 'now', '+3 days', 'start of day', '+12 hours'), strftime('%Y-%m-%dT%H:%M:00Z', 'now', '+3 days', 'start of day', '+12 hours', '+30 minutes'), 'open'),
  ('default', 'sl_05_4', 'off_05', strftime('%Y-%m-%dT%H:%M:00Z', 'now', '+5 days', 'start of day', '+14 hours'), strftime('%Y-%m-%dT%H:%M:00Z', 'now', '+5 days', 'start of day', '+14 hours', '+30 minutes'), 'open'),
  ('default', 'sl_05_5', 'off_05', strftime('%Y-%m-%dT%H:%M:00Z', 'now', '+7 days', 'start of day', '+10 hours'), strftime('%Y-%m-%dT%H:%M:00Z', 'now', '+7 days', 'start of day', '+10 hours', '+30 minutes'), 'open'),
  ('default', 'sl_06_1', 'off_06', strftime('%Y-%m-%dT%H:%M:00Z', 'now', '+2 days', 'start of day', '+13 hours'), strftime('%Y-%m-%dT%H:%M:00Z', 'now', '+2 days', 'start of day', '+14 hours'), 'open'),
  ('default', 'sl_06_2', 'off_06', strftime('%Y-%m-%dT%H:%M:00Z', 'now', '+4 days', 'start of day', '+11 hours'), strftime('%Y-%m-%dT%H:%M:00Z', 'now', '+4 days', 'start of day', '+12 hours'), 'open'),
  ('default', 'sl_06_3', 'off_06', strftime('%Y-%m-%dT%H:%M:00Z', 'now', '+6 days', 'start of day', '+14 hours'), strftime('%Y-%m-%dT%H:%M:00Z', 'now', '+6 days', 'start of day', '+15 hours'), 'open'),
  ('default', 'sl_07_1', 'off_07', strftime('%Y-%m-%dT%H:%M:00Z', 'now', '+1 day', 'start of day', '+18 hours'), strftime('%Y-%m-%dT%H:%M:00Z', 'now', '+1 day', 'start of day', '+18 hours', '+30 minutes'), 'open'),
  ('default', 'sl_07_2', 'off_07', strftime('%Y-%m-%dT%H:%M:00Z', 'now', '+3 days', 'start of day', '+17 hours'), strftime('%Y-%m-%dT%H:%M:00Z', 'now', '+3 days', 'start of day', '+17 hours', '+30 minutes'), 'open'),
  ('default', 'sl_07_3', 'off_07', strftime('%Y-%m-%dT%H:%M:00Z', 'now', '+5 days', 'start of day', '+16 hours'), strftime('%Y-%m-%dT%H:%M:00Z', 'now', '+5 days', 'start of day', '+16 hours', '+30 minutes'), 'open'),
  ('default', 'sl_08_1', 'off_08', strftime('%Y-%m-%dT%H:%M:00Z', 'now', '+2 days', 'start of day', '+15 hours'), strftime('%Y-%m-%dT%H:%M:00Z', 'now', '+2 days', 'start of day', '+15 hours', '+30 minutes'), 'open'),
  ('default', 'sl_08_2', 'off_08', strftime('%Y-%m-%dT%H:%M:00Z', 'now', '+6 days', 'start of day', '+13 hours'), strftime('%Y-%m-%dT%H:%M:00Z', 'now', '+6 days', 'start of day', '+13 hours', '+30 minutes'), 'open'),
  ('default', 'sl_09_1', 'off_09', strftime('%Y-%m-%dT%H:%M:00Z', 'now', '+1 day', 'start of day', '+11 hours'), strftime('%Y-%m-%dT%H:%M:00Z', 'now', '+1 day', 'start of day', '+12 hours'), 'open'),
  ('default', 'sl_09_2', 'off_09', strftime('%Y-%m-%dT%H:%M:00Z', 'now', '+3 days', 'start of day', '+14 hours'), strftime('%Y-%m-%dT%H:%M:00Z', 'now', '+3 days', 'start of day', '+15 hours'), 'open'),
  ('default', 'sl_09_3', 'off_09', strftime('%Y-%m-%dT%H:%M:00Z', 'now', '+7 days', 'start of day', '+15 hours'), strftime('%Y-%m-%dT%H:%M:00Z', 'now', '+7 days', 'start of day', '+16 hours'), 'open'),
  ('default', 'sl_10_1', 'off_10', strftime('%Y-%m-%dT%H:%M:00Z', 'now', '+3 days', 'start of day', '+10 hours'), strftime('%Y-%m-%dT%H:%M:00Z', 'now', '+3 days', 'start of day', '+11 hours'), 'open'),
  ('default', 'sl_10_2', 'off_10', strftime('%Y-%m-%dT%H:%M:00Z', 'now', '+6 days', 'start of day', '+16 hours'), strftime('%Y-%m-%dT%H:%M:00Z', 'now', '+6 days', 'start of day', '+17 hours'), 'open'),
  ('default', 'sl_11_1', 'off_11', strftime('%Y-%m-%dT%H:%M:00Z', 'now', '+4 days', 'start of day', '+14 hours'), strftime('%Y-%m-%dT%H:%M:00Z', 'now', '+4 days', 'start of day', '+15 hours'), 'open'),
  ('default', 'sl_11_2', 'off_11', strftime('%Y-%m-%dT%H:%M:00Z', 'now', '+7 days', 'start of day', '+11 hours'), strftime('%Y-%m-%dT%H:%M:00Z', 'now', '+7 days', 'start of day', '+12 hours'), 'open'),
  ('default', 'sl_12_1', 'off_12', strftime('%Y-%m-%dT%H:%M:00Z', 'now', '+2 days', 'start of day', '+18 hours'), strftime('%Y-%m-%dT%H:%M:00Z', 'now', '+2 days', 'start of day', '+19 hours'), 'open'),
  ('default', 'sl_12_2', 'off_12', strftime('%Y-%m-%dT%H:%M:00Z', 'now', '+5 days', 'start of day', '+18 hours'), strftime('%Y-%m-%dT%H:%M:00Z', 'now', '+5 days', 'start of day', '+19 hours'), 'open'),
  ('default', 'sl_12_3', 'off_12', strftime('%Y-%m-%dT%H:%M:00Z', 'now', '+7 days', 'start of day', '+17 hours'), strftime('%Y-%m-%dT%H:%M:00Z', 'now', '+7 days', 'start of day', '+18 hours'), 'open'),
  ('default', 'sl_13_1', 'off_13', strftime('%Y-%m-%dT%H:%M:00Z', 'now', '+2 days', 'start of day', '+10 hours'), strftime('%Y-%m-%dT%H:%M:00Z', 'now', '+2 days', 'start of day', '+11 hours'), 'booked'),
  ('default', 'sl_13_2', 'off_13', strftime('%Y-%m-%dT%H:%M:00Z', 'now', '+4 days', 'start of day', '+10 hours'), strftime('%Y-%m-%dT%H:%M:00Z', 'now', '+4 days', 'start of day', '+11 hours'), 'booked'),
  ('default', 'sl_14_1', 'off_14', strftime('%Y-%m-%dT%H:%M:00Z', 'now', '+3 days', 'start of day', '+16 hours'), strftime('%Y-%m-%dT%H:%M:00Z', 'now', '+3 days', 'start of day', '+16 hours', '+30 minutes'), 'booked');

INSERT OR IGNORE INTO ratings (workspace_id, id, offer_id, booking_id, rater_id, score, comment, created_at) VALUES
  ('default', 'rat_01', 'off_01', NULL, 'mem_dev',    5, 'Cleared three lifetime errors in twenty minutes.', '2026-12-03T12:00:00Z'),
  ('default', 'rat_02', 'off_01', NULL, 'mem_meera',  5, 'Precise mental model for references and slices.', '2026-12-04T15:00:00Z'),
  ('default', 'rat_03', 'off_01', NULL, 'mem_rohan',  4, 'Dense pace. Strong examples.', '2026-12-05T11:00:00Z'),
  ('default', 'rat_04', 'off_02', NULL, 'mem_ananya', 5, 'Immediate improvement in layout rhythm and baseline grids.', '2026-12-03T14:00:00Z'),
  ('default', 'rat_05', 'off_02', NULL, 'mem_kabir',  5, 'Clear visual critiques with printable templates.', '2026-12-05T16:00:00Z'),
  ('default', 'rat_06', 'off_03', NULL, 'mem_ananya', 5, 'Cut query scan time by 80 percent.', '2026-12-04T10:00:00Z'),
  ('default', 'rat_07', 'off_03', NULL, 'mem_rohan',  5, 'Zero fluff. Straight into query plans.', '2026-12-06T12:00:00Z'),
  ('default', 'rat_08', 'off_04', NULL, 'mem_meera',  4, 'Good right-hand drills for steady tempo.', '2026-12-04T18:00:00Z'),
  ('default', 'rat_09', 'off_04', NULL, 'mem_kabir',  5, 'Learned two alternate tunings in half an hour.', '2026-12-06T17:00:00Z'),
  ('default', 'rat_10', 'off_05', NULL, 'mem_dev',    5, 'Practical pitch correction every five minutes.', '2026-12-03T09:30:00Z'),
  ('default', 'rat_11', 'off_05', NULL, 'mem_meera',  4, 'Fast conversational drills.', '2026-12-05T09:30:00Z'),
  ('default', 'rat_12', 'off_05', NULL, 'mem_ananya', 5, 'High focus for one credit.', '2026-12-07T09:30:00Z'),
  ('default', 'rat_13', 'off_06', NULL, 'mem_kabir',  5, 'Walked out with two finished notebooks.', '2026-12-04T13:00:00Z'),
  ('default', 'rat_14', 'off_06', NULL, 'mem_rohan',  4, 'Clean stitching technique.', '2026-12-06T14:00:00Z'),
  ('default', 'rat_15', 'off_07', NULL, 'mem_dev',    4, 'Useful tmux keybindings and shell aliases.', '2026-12-05T19:00:00Z'),
  ('default', 'rat_16', 'off_07', NULL, 'mem_kabir',  4, 'Solid intro to pipes and ripgrep.', '2026-12-07T18:30:00Z'),
  ('default', 'rat_17', 'off_08', NULL, 'mem_dev',    5, 'Sharp review of axis scales and colour encoding.', '2026-12-05T15:30:00Z'),
  ('default', 'rat_18', 'off_08', NULL, 'mem_ananya', 4, 'Practical before-and-after chart edits.', '2026-12-07T14:00:00Z'),
  ('default', 'rat_19', 'off_09', NULL, 'mem_ananya', 5, 'Printed enclosure fit on the first try.', '2026-12-04T11:30:00Z'),
  ('default', 'rat_20', 'off_09', NULL, 'mem_meera',  4, 'Clear clearance chart for PLA prints.', '2026-12-06T11:30:00Z'),
  ('default', 'rat_21', 'off_10', NULL, 'mem_meera',  5, 'Unpacked long subordinate clauses systematically.', '2026-12-05T10:30:00Z'),
  ('default', 'rat_22', 'off_10', NULL, 'mem_dev',    4, 'Helpful glossary workflow.', '2026-12-07T11:00:00Z'),
  ('default', 'rat_23', 'off_11', NULL, 'mem_meera',  5, 'Exact optical sizing and tabular numeral rules.', '2026-12-06T15:00:00Z'),
  ('default', 'rat_24', 'off_11', NULL, 'mem_rohan',  5, 'Immediately usable type scale.', '2026-12-08T15:00:00Z'),
  ('default', 'rat_25', 'off_12', NULL, 'mem_kabir',  4, 'Clear signal flow walkthrough.', '2026-12-05T19:30:00Z'),
  ('default', 'rat_26', 'off_12', NULL, 'mem_ananya', 5, 'Built three distinct patches live.', '2026-12-08T18:30:00Z'),
  ('default', 'rat_27', 'off_13', NULL, 'mem_meera',  5, 'Crystal-clear breakdown of split-brain scenarios.', '2026-12-04T16:30:00Z'),
  ('default', 'rat_28', 'off_13', NULL, 'mem_rohan',  5, 'Strong protocol state diagrams.', '2026-12-07T16:30:00Z'),
  ('default', 'rat_29', 'off_14', NULL, 'mem_dev',    4, 'Great darkroom strip exposure demo.', '2026-12-06T16:00:00Z'),
  ('default', 'rat_30', 'off_14', NULL, 'mem_meera',  5, 'Calm, methodical print workflow.', '2026-12-08T16:00:00Z');
