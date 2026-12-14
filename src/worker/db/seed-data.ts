export const DEFAULT_ACTIVE_MEMBER_ID = "mem_ananya";

export interface SeedMember {
  id: string;
  handle: string;
  name: string;
  department: string;
  yearLabel: string;
  bio: string;
  avatarCode: string;
  accentColor: string;
  createdAt: string;
  entryId: string;
  entryCode: string;
}

export const SEED_MEMBERS: readonly SeedMember[] = [
  {
    id: "mem_ananya",
    handle: "ananya.rao",
    name: "Ananya Rao",
    department: "Computer Science",
    yearLabel: "Year 4",
    bio: "Distributed systems, Rust memory models, and technical writing.",
    avatarCode: "AR",
    accentColor: "#6E2332",
    createdAt: "2026-12-01T08:00:00Z",
    entryId: "we_init_ananya",
    entryCode: "TX-0001",
  },
  {
    id: "mem_dev",
    handle: "dev.kulkarni",
    name: "Dev Kulkarni",
    department: "Visual Design",
    yearLabel: "Year 3",
    bio: "Swiss grid systems, print typography, and editorial bookbinding.",
    avatarCode: "DK",
    accentColor: "#1F5B4C",
    createdAt: "2026-12-01T08:05:00Z",
    entryId: "we_init_dev",
    entryCode: "TX-0002",
  },
  {
    id: "mem_meera",
    handle: "meera.sen",
    name: "Meera Sen",
    department: "Applied Statistics",
    yearLabel: "Year 4",
    bio: "Bayesian inference, SQL query tuning, and clear chart design.",
    avatarCode: "MS",
    accentColor: "#9A6B1E",
    createdAt: "2026-12-01T08:10:00Z",
    entryId: "we_init_meera",
    entryCode: "TX-0003",
  },
  {
    id: "mem_rohan",
    handle: "rohan.verma",
    name: "Rohan Verma",
    department: "Mechanical Lab",
    yearLabel: "Year 3",
    bio: "CAD assemblies, analog synth patching, and acoustic guitar.",
    avatarCode: "RV",
    accentColor: "#334155",
    createdAt: "2026-12-01T08:15:00Z",
    entryId: "we_init_rohan",
    entryCode: "TX-0004",
  },
  {
    id: "mem_kabir",
    handle: "kabir.nair",
    name: "Kabir Nair",
    department: "Modern Languages",
    yearLabel: "Year 2",
    bio: "Conversational Japanese, German syntax, and darkroom photography.",
    avatarCode: "KN",
    accentColor: "#B43C1D",
    createdAt: "2026-12-01T08:20:00Z",
    entryId: "we_init_kabir",
    entryCode: "TX-0005",
  },
];

export interface SeedOffer {
  id: string;
  serialCode: string;
  mentorId: string;
  title: string;
  summary: string;
  category: string;
  level: string;
  durationMinutes: 30 | 60;
  creditCost: number;
  isFeatured: 0 | 1;
  createdAt: string;
}

export const SEED_OFFERS: readonly SeedOffer[] = [
  {
    id: "off_01",
    serialCode: "EX-101",
    mentorId: "mem_ananya",
    title: "Rust Ownership & Lifetimes Lab",
    summary: "Live borrow-checker debugging with real struct lifetimes.",
    category: "Systems",
    level: "Intermediate",
    durationMinutes: 60,
    creditCost: 4,
    isFeatured: 1,
    createdAt: "2026-12-02T09:00:00Z",
  },
  {
    id: "off_02",
    serialCode: "EX-102",
    mentorId: "mem_dev",
    title: "Swiss Editorial Grid Systems",
    summary: "Construct modular 12-column print and web layouts.",
    category: "Design",
    level: "Intermediate",
    durationMinutes: 60,
    creditCost: 3,
    isFeatured: 1,
    createdAt: "2026-12-02T09:15:00Z",
  },
  {
    id: "off_03",
    serialCode: "EX-103",
    mentorId: "mem_meera",
    title: "SQLite & D1 Query Profiling",
    summary: "Read EXPLAIN plans and design covering indexes.",
    category: "Data",
    level: "Advanced",
    durationMinutes: 60,
    creditCost: 5,
    isFeatured: 1,
    createdAt: "2026-12-02T09:30:00Z",
  },
  {
    id: "off_04",
    serialCode: "EX-104",
    mentorId: "mem_rohan",
    title: "Fingerstyle Guitar Voicings",
    summary: "Open tunings, alternating bass, and clean right-hand timing.",
    category: "Music",
    level: "Beginner",
    durationMinutes: 30,
    creditCost: 2,
    isFeatured: 0,
    createdAt: "2026-12-02T09:45:00Z",
  },
  {
    id: "off_05",
    serialCode: "EX-105",
    mentorId: "mem_kabir",
    title: "Spoken Japanese Pitch & Drill",
    summary: "30-minute rapid dialogue and pitch accent correction.",
    category: "Languages",
    level: "Beginner",
    durationMinutes: 30,
    creditCost: 1,
    isFeatured: 1,
    createdAt: "2026-12-02T10:00:00Z",
  },
  {
    id: "off_06",
    serialCode: "EX-106",
    mentorId: "mem_dev",
    title: "Hand-Sewn Pamphlet Binding",
    summary: "Fold, pierce, and stitch archival paper signatures.",
    category: "Craft",
    level: "Beginner",
    durationMinutes: 60,
    creditCost: 2,
    isFeatured: 0,
    createdAt: "2026-12-02T10:15:00Z",
  },
  {
    id: "off_07",
    serialCode: "EX-107",
    mentorId: "mem_ananya",
    title: "Linux Shell & Tmux Workflows",
    summary: "Fast terminal navigation, pipelines, and session layouts.",
    category: "Systems",
    level: "Beginner",
    durationMinutes: 30,
    creditCost: 2,
    isFeatured: 0,
    createdAt: "2026-12-02T10:30:00Z",
  },
  {
    id: "off_08",
    serialCode: "EX-108",
    mentorId: "mem_meera",
    title: "Statistical Chart Critique",
    summary: "Remove visual clutter and pick exact encodings for data.",
    category: "Data",
    level: "Intermediate",
    durationMinutes: 30,
    creditCost: 3,
    isFeatured: 0,
    createdAt: "2026-12-02T10:45:00Z",
  },
  {
    id: "off_09",
    serialCode: "EX-109",
    mentorId: "mem_rohan",
    title: "Parametric CAD Tolerances",
    summary: "Constraint sketches and print-ready mechanical clearances.",
    category: "Craft",
    level: "Intermediate",
    durationMinutes: 60,
    creditCost: 4,
    isFeatured: 0,
    createdAt: "2026-12-02T11:00:00Z",
  },
  {
    id: "off_10",
    serialCode: "EX-110",
    mentorId: "mem_kabir",
    title: "German Academic Reading Clinic",
    summary: "Parse dense clause structure and compound nouns cleanly.",
    category: "Languages",
    level: "Advanced",
    durationMinutes: 60,
    creditCost: 3,
    isFeatured: 0,
    createdAt: "2026-12-02T11:15:00Z",
  },
  {
    id: "off_11",
    serialCode: "EX-111",
    mentorId: "mem_dev",
    title: "Variable Type Pairing Studio",
    summary: "Balance serif display faces with tabular mono data.",
    category: "Design",
    level: "Advanced",
    durationMinutes: 60,
    creditCost: 4,
    isFeatured: 0,
    createdAt: "2026-12-02T11:30:00Z",
  },
  {
    id: "off_12",
    serialCode: "EX-112",
    mentorId: "mem_rohan",
    title: "Modular Synth Subtractive Patching",
    summary: "Oscillators, envelopes, and filter modulation from scratch.",
    category: "Music",
    level: "Intermediate",
    durationMinutes: 60,
    creditCost: 3,
    isFeatured: 0,
    createdAt: "2026-12-02T11:45:00Z",
  },
  {
    id: "off_13",
    serialCode: "EX-113",
    mentorId: "mem_ananya",
    title: "Distributed Consensus in Practice",
    summary: "Raft log replication failure modes and leader election.",
    category: "Systems",
    level: "Advanced",
    durationMinutes: 60,
    creditCost: 5,
    isFeatured: 0,
    createdAt: "2026-12-02T12:00:00Z",
  },
  {
    id: "off_14",
    serialCode: "EX-114",
    mentorId: "mem_kabir",
    title: "35mm Black & White Darkroom Print",
    summary: "Test strips, contrast filters, and archival washing.",
    category: "Design",
    level: "Beginner",
    durationMinutes: 30,
    creditCost: 1,
    isFeatured: 0,
    createdAt: "2026-12-02T12:15:00Z",
  },
];

interface SeedSlotSpec {
  id: string;
  offerId: string;
  dayOffset: number;
  hourUtc: number;
  minuteUtc: number;
  durationMinutes: 30 | 60;
  status: "open" | "booked";
}

export const SEED_SLOT_SPECS: readonly SeedSlotSpec[] = [
  { id: "sl_01_1", offerId: "off_01", dayOffset: 1, hourUtc: 10, minuteUtc: 0, durationMinutes: 60, status: "open" },
  { id: "sl_01_2", offerId: "off_01", dayOffset: 2, hourUtc: 14, minuteUtc: 0, durationMinutes: 60, status: "open" },
  { id: "sl_01_3", offerId: "off_01", dayOffset: 4, hourUtc: 16, minuteUtc: 0, durationMinutes: 60, status: "open" },
  { id: "sl_01_4", offerId: "off_01", dayOffset: 6, hourUtc: 11, minuteUtc: 0, durationMinutes: 60, status: "open" },

  { id: "sl_02_1", offerId: "off_02", dayOffset: 1, hourUtc: 13, minuteUtc: 0, durationMinutes: 60, status: "open" },
  { id: "sl_02_2", offerId: "off_02", dayOffset: 3, hourUtc: 15, minuteUtc: 0, durationMinutes: 60, status: "open" },
  { id: "sl_02_3", offerId: "off_02", dayOffset: 5, hourUtc: 10, minuteUtc: 0, durationMinutes: 60, status: "open" },

  { id: "sl_03_1", offerId: "off_03", dayOffset: 2, hourUtc: 11, minuteUtc: 0, durationMinutes: 60, status: "open" },
  { id: "sl_03_2", offerId: "off_03", dayOffset: 5, hourUtc: 17, minuteUtc: 0, durationMinutes: 60, status: "open" },

  { id: "sl_04_1", offerId: "off_04", dayOffset: 1, hourUtc: 16, minuteUtc: 0, durationMinutes: 30, status: "open" },
  { id: "sl_04_2", offerId: "off_04", dayOffset: 2, hourUtc: 17, minuteUtc: 0, durationMinutes: 30, status: "open" },
  { id: "sl_04_3", offerId: "off_04", dayOffset: 4, hourUtc: 18, minuteUtc: 0, durationMinutes: 30, status: "open" },
  { id: "sl_04_4", offerId: "off_04", dayOffset: 6, hourUtc: 15, minuteUtc: 0, durationMinutes: 30, status: "open" },

  { id: "sl_05_1", offerId: "off_05", dayOffset: 1, hourUtc: 9, minuteUtc: 0, durationMinutes: 30, status: "open" },
  { id: "sl_05_2", offerId: "off_05", dayOffset: 2, hourUtc: 9, minuteUtc: 30, durationMinutes: 30, status: "open" },
  { id: "sl_05_3", offerId: "off_05", dayOffset: 3, hourUtc: 12, minuteUtc: 0, durationMinutes: 30, status: "open" },
  { id: "sl_05_4", offerId: "off_05", dayOffset: 5, hourUtc: 14, minuteUtc: 0, durationMinutes: 30, status: "open" },
  { id: "sl_05_5", offerId: "off_05", dayOffset: 7, hourUtc: 10, minuteUtc: 0, durationMinutes: 30, status: "open" },

  { id: "sl_06_1", offerId: "off_06", dayOffset: 2, hourUtc: 13, minuteUtc: 0, durationMinutes: 60, status: "open" },
  { id: "sl_06_2", offerId: "off_06", dayOffset: 4, hourUtc: 11, minuteUtc: 0, durationMinutes: 60, status: "open" },
  { id: "sl_06_3", offerId: "off_06", dayOffset: 6, hourUtc: 14, minuteUtc: 0, durationMinutes: 60, status: "open" },

  { id: "sl_07_1", offerId: "off_07", dayOffset: 1, hourUtc: 18, minuteUtc: 0, durationMinutes: 30, status: "open" },
  { id: "sl_07_2", offerId: "off_07", dayOffset: 3, hourUtc: 17, minuteUtc: 0, durationMinutes: 30, status: "open" },
  { id: "sl_07_3", offerId: "off_07", dayOffset: 5, hourUtc: 16, minuteUtc: 0, durationMinutes: 30, status: "open" },

  { id: "sl_08_1", offerId: "off_08", dayOffset: 2, hourUtc: 15, minuteUtc: 0, durationMinutes: 30, status: "open" },
  { id: "sl_08_2", offerId: "off_08", dayOffset: 6, hourUtc: 13, minuteUtc: 0, durationMinutes: 30, status: "open" },

  { id: "sl_09_1", offerId: "off_09", dayOffset: 1, hourUtc: 11, minuteUtc: 0, durationMinutes: 60, status: "open" },
  { id: "sl_09_2", offerId: "off_09", dayOffset: 3, hourUtc: 14, minuteUtc: 0, durationMinutes: 60, status: "open" },
  { id: "sl_09_3", offerId: "off_09", dayOffset: 7, hourUtc: 15, minuteUtc: 0, durationMinutes: 60, status: "open" },

  { id: "sl_10_1", offerId: "off_10", dayOffset: 3, hourUtc: 10, minuteUtc: 0, durationMinutes: 60, status: "open" },
  { id: "sl_10_2", offerId: "off_10", dayOffset: 6, hourUtc: 16, minuteUtc: 0, durationMinutes: 60, status: "open" },

  { id: "sl_11_1", offerId: "off_11", dayOffset: 4, hourUtc: 14, minuteUtc: 0, durationMinutes: 60, status: "open" },
  { id: "sl_11_2", offerId: "off_11", dayOffset: 7, hourUtc: 11, minuteUtc: 0, durationMinutes: 60, status: "open" },

  { id: "sl_12_1", offerId: "off_12", dayOffset: 2, hourUtc: 18, minuteUtc: 0, durationMinutes: 60, status: "open" },
  { id: "sl_12_2", offerId: "off_12", dayOffset: 5, hourUtc: 18, minuteUtc: 0, durationMinutes: 60, status: "open" },
  { id: "sl_12_3", offerId: "off_12", dayOffset: 7, hourUtc: 17, minuteUtc: 0, durationMinutes: 60, status: "open" },

  // Fully booked offers (0 open slots)
  { id: "sl_13_1", offerId: "off_13", dayOffset: 2, hourUtc: 10, minuteUtc: 0, durationMinutes: 60, status: "booked" },
  { id: "sl_13_2", offerId: "off_13", dayOffset: 4, hourUtc: 10, minuteUtc: 0, durationMinutes: 60, status: "booked" },
  { id: "sl_14_1", offerId: "off_14", dayOffset: 3, hourUtc: 16, minuteUtc: 0, durationMinutes: 30, status: "booked" },
];

export interface SeedRating {
  id: string;
  offerId: string;
  raterId: string;
  score: number;
  comment: string;
  createdAt: string;
}

export const SEED_RATINGS: readonly SeedRating[] = [
  { id: "rat_01", offerId: "off_01", raterId: "mem_dev", score: 5, comment: "Cleared three lifetime errors in twenty minutes.", createdAt: "2026-12-03T12:00:00Z" },
  { id: "rat_02", offerId: "off_01", raterId: "mem_meera", score: 5, comment: "Precise mental model for references and slices.", createdAt: "2026-12-04T15:00:00Z" },
  { id: "rat_03", offerId: "off_01", raterId: "mem_rohan", score: 4, comment: "Dense pace. Strong examples.", createdAt: "2026-12-05T11:00:00Z" },
  { id: "rat_04", offerId: "off_02", raterId: "mem_ananya", score: 5, comment: "Immediate improvement in layout rhythm and baseline grids.", createdAt: "2026-12-03T14:00:00Z" },
  { id: "rat_05", offerId: "off_02", raterId: "mem_kabir", score: 5, comment: "Clear visual critiques with printable templates.", createdAt: "2026-12-05T16:00:00Z" },
  { id: "rat_06", offerId: "off_03", raterId: "mem_ananya", score: 5, comment: "Cut query scan time by 80 percent.", createdAt: "2026-12-04T10:00:00Z" },
  { id: "rat_07", offerId: "off_03", raterId: "mem_rohan", score: 5, comment: "Zero fluff. Straight into query plans.", createdAt: "2026-12-06T12:00:00Z" },
  { id: "rat_08", offerId: "off_04", raterId: "mem_meera", score: 4, comment: "Good right-hand drills for steady tempo.", createdAt: "2026-12-04T18:00:00Z" },
  { id: "rat_09", offerId: "off_04", raterId: "mem_kabir", score: 5, comment: "Learned two alternate tunings in half an hour.", createdAt: "2026-12-06T17:00:00Z" },
  { id: "rat_10", offerId: "off_05", raterId: "mem_dev", score: 5, comment: "Practical pitch correction every five minutes.", createdAt: "2026-12-03T09:30:00Z" },
  { id: "rat_11", offerId: "off_05", raterId: "mem_meera", score: 4, comment: "Fast conversational drills.", createdAt: "2026-12-05T09:30:00Z" },
  { id: "rat_12", offerId: "off_05", raterId: "mem_ananya", score: 5, comment: "High focus for one credit.", createdAt: "2026-12-07T09:30:00Z" },
  { id: "rat_13", offerId: "off_06", raterId: "mem_kabir", score: 5, comment: "Walked out with two finished notebooks.", createdAt: "2026-12-04T13:00:00Z" },
  { id: "rat_14", offerId: "off_06", raterId: "mem_rohan", score: 4, comment: "Clean stitching technique.", createdAt: "2026-12-06T14:00:00Z" },
  { id: "rat_15", offerId: "off_07", raterId: "mem_dev", score: 4, comment: "Useful tmux keybindings and shell aliases.", createdAt: "2026-12-05T19:00:00Z" },
  { id: "rat_16", offerId: "off_07", raterId: "mem_kabir", score: 4, comment: "Solid intro to pipes and ripgrep.", createdAt: "2026-12-07T18:30:00Z" },
  { id: "rat_17", offerId: "off_08", raterId: "mem_dev", score: 5, comment: "Sharp review of axis scales and colour encoding.", createdAt: "2026-12-05T15:30:00Z" },
  { id: "rat_18", offerId: "off_08", raterId: "mem_ananya", score: 4, comment: "Practical before-and-after chart edits.", createdAt: "2026-12-07T14:00:00Z" },
  { id: "rat_19", offerId: "off_09", raterId: "mem_ananya", score: 5, comment: "Printed enclosure fit on the first try.", createdAt: "2026-12-04T11:30:00Z" },
  { id: "rat_20", offerId: "off_09", raterId: "mem_meera", score: 4, comment: "Clear clearance chart for PLA prints.", createdAt: "2026-12-06T11:30:00Z" },
  { id: "rat_21", offerId: "off_10", raterId: "mem_meera", score: 5, comment: "Unpacked long subordinate clauses systematically.", createdAt: "2026-12-05T10:30:00Z" },
  { id: "rat_22", offerId: "off_10", raterId: "mem_dev", score: 4, comment: "Helpful glossary workflow.", createdAt: "2026-12-07T11:00:00Z" },
  { id: "rat_23", offerId: "off_11", raterId: "mem_meera", score: 5, comment: "Exact optical sizing and tabular numeral rules.", createdAt: "2026-12-06T15:00:00Z" },
  { id: "rat_24", offerId: "off_11", raterId: "mem_rohan", score: 5, comment: "Immediately usable type scale.", createdAt: "2026-12-08T15:00:00Z" },
  { id: "rat_25", offerId: "off_12", raterId: "mem_kabir", score: 4, comment: "Clear signal flow walkthrough.", createdAt: "2026-12-05T19:30:00Z" },
  { id: "rat_26", offerId: "off_12", raterId: "mem_ananya", score: 5, comment: "Built three distinct patches live.", createdAt: "2026-12-08T18:30:00Z" },
  { id: "rat_27", offerId: "off_13", raterId: "mem_meera", score: 5, comment: "Crystal-clear breakdown of split-brain scenarios.", createdAt: "2026-12-04T16:30:00Z" },
  { id: "rat_28", offerId: "off_13", raterId: "mem_rohan", score: 5, comment: "Strong protocol state diagrams.", createdAt: "2026-12-07T16:30:00Z" },
  { id: "rat_29", offerId: "off_14", raterId: "mem_dev", score: 4, comment: "Great darkroom strip exposure demo.", createdAt: "2026-12-06T16:00:00Z" },
  { id: "rat_30", offerId: "off_14", raterId: "mem_meera", score: 5, comment: "Calm, methodical print workflow.", createdAt: "2026-12-08T16:00:00Z" },
];

export function computeSeedSlotTimes(
  spec: SeedSlotSpec,
  baseNow: Date = new Date()
): { startsAt: string; endsAt: string } {
  const start = new Date(
    Date.UTC(
      baseNow.getUTCFullYear(),
      baseNow.getUTCMonth(),
      baseNow.getUTCDate() + spec.dayOffset,
      spec.hourUtc,
      spec.minuteUtc,
      0,
      0
    )
  );
  const end = new Date(start.getTime() + spec.durationMinutes * 60_000);
  return {
    startsAt: start.toISOString().replace(".000Z", "Z"),
    endsAt: end.toISOString().replace(".000Z", "Z"),
  };
}
