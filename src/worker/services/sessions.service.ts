import type { OfferCategory, SessionStatusType } from "../../shared/schemas";
import type {
  MentorDeskOverview,
  SessionItem,
  SessionsOverview,
} from "../../shared/types";
import {
  calculateCancellationRefund,
  canCompleteSession,
} from "../domain/rules";
import { memberExists } from "./members.service";
import { listOffers } from "./offers.service";

interface SessionRow {
  id: string;
  booking_code: string;
  offer_id: string;
  offer_serial_code: string;
  offer_title: string;
  category: OfferCategory;
  duration_minutes: 30 | 60;
  credit_cost: number;
  slot_id: string;
  starts_at: string;
  ends_at: string;
  mentor_id: string;
  mentor_name: string;
  mentor_avatar_code: string;
  learner_id: string;
  learner_name: string;
  learner_avatar_code: string;
  status: SessionStatusType;
  note: string | null;
  created_at: string;
  rating_score: number | null;
}

interface StatusCountRow {
  status: SessionStatusType;
  count: number;
}

export function mapSessionRow(
  row: SessionRow,
  actingMemberId: string,
  nowMs: number
): SessionItem {
  const creditCost = Number(row.credit_cost);
  const hasRating = row.rating_score !== null && row.rating_score !== undefined;
  const isLearner = row.learner_id === actingMemberId;
  const isMentor = row.mentor_id === actingMemberId;
  const canCancel = isLearner && row.status === "booked";
  const canComplete = isMentor && canCompleteSession(row.status, row.starts_at, nowMs);
  const canRate = isLearner && row.status === "completed" && !hasRating;

  const estimatedRefund = canCancel
    ? calculateCancellationRefund(creditCost, row.starts_at, nowMs).refundCredits
    : null;

  return {
    id: row.id,
    bookingCode: row.booking_code,
    offerId: row.offer_id,
    offerSerialCode: row.offer_serial_code,
    offerTitle: row.offer_title,
    category: row.category,
    durationMinutes: row.duration_minutes,
    creditCost,
    slotId: row.slot_id,
    startsAt: row.starts_at,
    endsAt: row.ends_at,
    mentorId: row.mentor_id,
    mentorName: row.mentor_name,
    mentorAvatarCode: row.mentor_avatar_code,
    learnerId: row.learner_id,
    learnerName: row.learner_name,
    learnerAvatarCode: row.learner_avatar_code,
    status: row.status,
    note: row.note,
    createdAt: row.created_at,
    hasRating,
    ratingScore: hasRating ? Number(row.rating_score) : null,
    canCancel,
    canComplete,
    canRate,
    estimatedRefund,
  };
}

export const SESSION_JOIN_SELECT = `
  SELECT
    b.id,
    b.booking_code,
    b.offer_id,
    o.serial_code AS offer_serial_code,
    o.title AS offer_title,
    o.category,
    o.duration_minutes,
    b.credit_cost,
    b.slot_id,
    s.starts_at,
    s.ends_at,
    b.mentor_id,
    mentor.name AS mentor_name,
    mentor.avatar_code AS mentor_avatar_code,
    b.learner_id,
    learner.name AS learner_name,
    learner.avatar_code AS learner_avatar_code,
    b.status,
    b.note,
    b.created_at,
    (SELECT r.score FROM ratings r WHERE r.workspace_id = b.workspace_id AND r.booking_id = b.id LIMIT 1) AS rating_score
  FROM bookings b
  INNER JOIN offers o ON o.workspace_id = b.workspace_id AND o.id = b.offer_id
  INNER JOIN slots s ON s.workspace_id = b.workspace_id AND s.id = b.slot_id
  INNER JOIN members mentor ON mentor.workspace_id = b.workspace_id AND mentor.id = b.mentor_id
  INNER JOIN members learner ON learner.workspace_id = b.workspace_id AND learner.id = b.learner_id
`;

export async function getBookingById(
  db: D1Database,
  workspaceId: string,
  bookingId: string,
  actingMemberId: string,
  now: Date = new Date()
): Promise<SessionItem | null> {
  const row = await db
    .prepare(
      `${SESSION_JOIN_SELECT}
       WHERE b.workspace_id = ? AND b.id = ?
       LIMIT 1`
    )
    .bind(workspaceId, bookingId)
    .first<SessionRow>();

  return row ? mapSessionRow(row, actingMemberId, now.getTime()) : null;
}

export async function getMemberSessions(
  db: D1Database,
  workspaceId: string,
  memberId: string,
  status?: SessionStatusType,
  now: Date = new Date()
): Promise<SessionsOverview | null> {
  const exists = await memberExists(db, workspaceId, memberId);
  if (!exists) {
    return null;
  }

  const nowMs = now.getTime();

  const countsQuery = db
    .prepare(
      `SELECT status, COUNT(*) AS count
       FROM bookings
       WHERE workspace_id = ? AND learner_id = ?
       GROUP BY status`
    )
    .bind(workspaceId, memberId);

  const listQuery = status
    ? db
        .prepare(
          `${SESSION_JOIN_SELECT}
           WHERE b.workspace_id = ? AND b.learner_id = ? AND b.status = ?
           ORDER BY s.starts_at ASC`
        )
        .bind(workspaceId, memberId, status)
    : db
        .prepare(
          `${SESSION_JOIN_SELECT}
           WHERE b.workspace_id = ? AND b.learner_id = ?
           ORDER BY s.starts_at ASC`
        )
        .bind(workspaceId, memberId);

  const [countsResult, listResult] = await db.batch([countsQuery, listQuery]);

  const counts = { booked: 0, completed: 0, cancelled: 0 };
  for (const row of (countsResult.results ?? []) as StatusCountRow[]) {
    if (row.status in counts) {
      counts[row.status] = Number(row.count);
    }
  }

  const sessions = ((listResult.results ?? []) as SessionRow[]).map((r) =>
    mapSessionRow(r, memberId, nowMs)
  );

  return {
    memberId,
    counts,
    sessions,
  };
}

export async function getMentorDeskOverview(
  db: D1Database,
  workspaceId: string,
  memberId: string,
  now: Date = new Date()
): Promise<MentorDeskOverview | null> {
  const exists = await memberExists(db, workspaceId, memberId);
  if (!exists) {
    return null;
  }

  const nowMs = now.getTime();
  const [offers, incomingResult] = await Promise.all([
    listOffers(db, workspaceId, { mentorId: memberId, sort: "featured" }, now),
    db
      .prepare(
        `${SESSION_JOIN_SELECT}
         WHERE b.workspace_id = ? AND b.mentor_id = ?
         ORDER BY s.starts_at ASC`
      )
      .bind(workspaceId, memberId)
      .all<SessionRow>(),
  ]);

  const incomingBookings = ((incomingResult.results ?? []) as SessionRow[]).map((r) =>
    mapSessionRow(r, memberId, nowMs)
  );
  const openSlots = offers.reduce((acc, offer) => acc + offer.openSlotCount, 0);
  const completedCount = incomingBookings.filter((b) => b.status === "completed").length;

  let weightedSum = 0;
  let totalRatings = 0;
  for (const offer of offers) {
    if (offer.averageRating !== null && offer.ratingCount > 0) {
      weightedSum += offer.averageRating * offer.ratingCount;
      totalRatings += offer.ratingCount;
    }
  }

  return {
    memberId,
    offers,
    incomingBookings,
    stats: {
      activeOffers: offers.length,
      openSlots,
      incomingCount: incomingBookings.length,
      completedCount,
      averageRating:
        totalRatings > 0 ? Number((weightedSum / totalRatings).toFixed(2)) : null,
    },
  };
}
