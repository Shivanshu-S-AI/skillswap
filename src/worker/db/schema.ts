import { sql } from "drizzle-orm";
import {
  index,
  integer,
  primaryKey,
  sqliteTable,
  text,
} from "drizzle-orm/sqlite-core";

export const workspaces = sqliteTable("workspaces", {
  id: text("id").primaryKey(),
  activeMemberId: text("active_member_id").notNull().default("mem_ananya"),
  createdAt: text("created_at")
    .notNull()
    .default(sql`(strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))`),
  updatedAt: text("updated_at")
    .notNull()
    .default(sql`(strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))`),
});

export const members = sqliteTable(
  "members",
  {
    workspaceId: text("workspace_id")
      .notNull()
      .references(() => workspaces.id, { onDelete: "cascade" }),
    id: text("id").notNull(),
    handle: text("handle").notNull(),
    name: text("name").notNull(),
    department: text("department").notNull(),
    yearLabel: text("year_label").notNull(),
    bio: text("bio").notNull(),
    avatarCode: text("avatar_code").notNull(),
    accentColor: text("accent_color").notNull(),
    createdAt: text("created_at")
      .notNull()
      .default(sql`(strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))`),
  },
  (table) => [primaryKey({ columns: [table.workspaceId, table.id] })]
);

export const offers = sqliteTable(
  "offers",
  {
    workspaceId: text("workspace_id").notNull(),
    id: text("id").notNull(),
    serialCode: text("serial_code").notNull(),
    mentorId: text("mentor_id").notNull(),
    title: text("title").notNull(),
    summary: text("summary").notNull(),
    category: text("category").notNull(),
    level: text("level").notNull(),
    durationMinutes: integer("duration_minutes").notNull(),
    creditCost: integer("credit_cost").notNull(),
    isFeatured: integer("is_featured").notNull().default(0),
    status: text("status").notNull().default("active"),
    createdAt: text("created_at")
      .notNull()
      .default(sql`(strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))`),
  },
  (table) => [
    primaryKey({ columns: [table.workspaceId, table.id] }),
    index("idx_offers_ws_mentor").on(table.workspaceId, table.mentorId),
    index("idx_offers_ws_cat_lvl").on(table.workspaceId, table.category, table.level),
  ]
);

export const slots = sqliteTable(
  "slots",
  {
    workspaceId: text("workspace_id").notNull(),
    id: text("id").notNull(),
    offerId: text("offer_id").notNull(),
    startsAt: text("starts_at").notNull(),
    endsAt: text("ends_at").notNull(),
    status: text("status").notNull().default("open"),
    createdAt: text("created_at")
      .notNull()
      .default(sql`(strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))`),
  },
  (table) => [
    primaryKey({ columns: [table.workspaceId, table.id] }),
    index("idx_slots_ws_offer_status_start").on(
      table.workspaceId,
      table.offerId,
      table.status,
      table.startsAt
    ),
  ]
);

export const bookings = sqliteTable(
  "bookings",
  {
    workspaceId: text("workspace_id").notNull(),
    id: text("id").notNull(),
    bookingCode: text("booking_code").notNull(),
    offerId: text("offer_id").notNull(),
    slotId: text("slot_id").notNull(),
    mentorId: text("mentor_id").notNull(),
    learnerId: text("learner_id").notNull(),
    creditCost: integer("credit_cost").notNull(),
    status: text("status").notNull().default("booked"),
    note: text("note"),
    createdAt: text("created_at")
      .notNull()
      .default(sql`(strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))`),
    updatedAt: text("updated_at")
      .notNull()
      .default(sql`(strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))`),
  },
  (table) => [
    primaryKey({ columns: [table.workspaceId, table.id] }),
    index("idx_bookings_ws_learner_status").on(
      table.workspaceId,
      table.learnerId,
      table.status
    ),
    index("idx_bookings_ws_mentor_status").on(
      table.workspaceId,
      table.mentorId,
      table.status
    ),
  ]
);

export const slotReservations = sqliteTable(
  "slot_reservations",
  {
    workspaceId: text("workspace_id").notNull(),
    id: text("id").notNull(),
    slotId: text("slot_id").notNull(),
    memberId: text("member_id").notNull(),
    bookingId: text("booking_id"),
    expiresAt: text("expires_at").notNull(),
    createdAt: text("created_at")
      .notNull()
      .default(sql`(strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))`),
  },
  (table) => [primaryKey({ columns: [table.workspaceId, table.id] })]
);

export const walletEntries = sqliteTable(
  "wallet_entries",
  {
    workspaceId: text("workspace_id").notNull(),
    id: text("id").notNull(),
    entryCode: text("entry_code").notNull(),
    memberId: text("member_id").notNull(),
    bookingId: text("booking_id"),
    category: text("category").notNull(),
    amountCredits: integer("amount_credits").notNull(),
    note: text("note").notNull(),
    createdAt: text("created_at")
      .notNull()
      .default(sql`(strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))`),
  },
  (table) => [
    primaryKey({ columns: [table.workspaceId, table.id] }),
    index("idx_wallet_ws_member_created").on(
      table.workspaceId,
      table.memberId,
      table.createdAt
    ),
  ]
);

export const ratings = sqliteTable(
  "ratings",
  {
    workspaceId: text("workspace_id").notNull(),
    id: text("id").notNull(),
    offerId: text("offer_id").notNull(),
    bookingId: text("booking_id"),
    raterId: text("rater_id").notNull(),
    score: integer("score").notNull(),
    comment: text("comment").notNull(),
    createdAt: text("created_at")
      .notNull()
      .default(sql`(strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))`),
  },
  (table) => [
    primaryKey({ columns: [table.workspaceId, table.id] }),
    index("idx_ratings_ws_offer").on(table.workspaceId, table.offerId),
  ]
);
