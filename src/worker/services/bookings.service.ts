import type { CreateBookingInput, SubmitRatingInput } from "../../shared/schemas";
import type {
  BookingResult,
  CancelBookingResult,
  CompleteSessionResult,
  RatingItem,
  SubmitRatingResult,
} from "../../shared/types";
import {
  MAX_ACTIVE_BOOKINGS,
  ServiceError,
  calculateCancellationRefund,
  generateCode,
  generateId,
  isSlotInPast,
} from "../domain/rules";
import { getBookingById } from "./sessions.service";
import { getMemberBalance } from "./wallet.service";

interface OfferSlotCheckRow {
  offer_id: string;
  offer_title: string;
  offer_status: string;
  mentor_id: string;
  credit_cost: number;
  slot_id: string;
  starts_at: string;
  ends_at: string;
  slot_status: string;
}

interface BookingCoreRow {
  id: string;
  booking_code: string;
  offer_id: string;
  offer_title: string;
  slot_id: string;
  starts_at: string;
  mentor_id: string;
  learner_id: string;
  credit_cost: number;
  status: "booked" | "completed" | "cancelled";
}

function isConstraintError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return (
    msg.includes("UNIQUE constraint failed") ||
    msg.includes("CHECK constraint failed") ||
    msg.includes("SQLITE_CONSTRAINT")
  );
}

async function diagnoseBookingRejection(
  db: D1Database,
  workspaceId: string,
  learnerId: string,
  offerId: string,
  slotId: string,
  now: Date
): Promise<ServiceError> {
  const nowMs = now.getTime();

  const row = await db
    .prepare(
      `SELECT
         o.id AS offer_id,
         o.title AS offer_title,
         o.status AS offer_status,
         o.mentor_id,
         o.credit_cost,
         s.id AS slot_id,
         s.starts_at,
         s.ends_at,
         s.status AS slot_status
       FROM offers o
       INNER JOIN slots s ON s.workspace_id = o.workspace_id AND s.offer_id = o.id
       WHERE o.workspace_id = ? AND o.id = ? AND s.id = ?
       LIMIT 1`
    )
    .bind(workspaceId, offerId, slotId)
    .first<OfferSlotCheckRow>();

  if (!row) {
    return new ServiceError(404, "SLOT_NOT_FOUND", "Offer or slot not found");
  }

  if (row.offer_status !== "active") {
    return new ServiceError(409, "OFFER_INACTIVE", "Offer is not active");
  }

  if (row.mentor_id === learnerId) {
    return new ServiceError(
      409,
      "SELF_BOOKING_FORBIDDEN",
      "Cannot book your own skill offer"
    );
  }

  if (isSlotInPast(row.starts_at, nowMs)) {
    return new ServiceError(
      409,
      "SLOT_IN_PAST",
      "Cannot book a slot in the past"
    );
  }

  if (row.slot_status !== "open") {
    return new ServiceError(
      409,
      "SLOT_OCCUPIED",
      "Selected slot is already occupied"
    );
  }

  const [activeRes, overlapRes, balance] = await Promise.all([
    db
      .prepare(
        `SELECT COUNT(*) AS cnt
         FROM bookings
         WHERE workspace_id = ? AND learner_id = ? AND status = 'booked'`
      )
      .bind(workspaceId, learnerId)
      .first<{ cnt: number }>(),
    db
      .prepare(
        `SELECT b.id
         FROM bookings b
         INNER JOIN slots s ON s.workspace_id = b.workspace_id AND s.id = b.slot_id
         WHERE b.workspace_id = ?
           AND b.learner_id = ?
           AND b.status = 'booked'
           AND s.starts_at < ?
           AND s.ends_at > ?
         LIMIT 1`
      )
      .bind(workspaceId, learnerId, row.ends_at, row.starts_at)
      .first<{ id: string }>(),
    getMemberBalance(db, workspaceId, learnerId),
  ]);

  if (Number(activeRes?.cnt ?? 0) >= MAX_ACTIVE_BOOKINGS) {
    return new ServiceError(
      409,
      "MAX_ACTIVE_BOOKINGS",
      "Maximum of 3 active bookings reached"
    );
  }

  if (overlapRes) {
    return new ServiceError(
      409,
      "OVERLAPPING_BOOKING",
      "Another booked session overlaps this time slot"
    );
  }

  if (balance < Number(row.credit_cost)) {
    return new ServiceError(
      409,
      "INSUFFICIENT_CREDITS",
      `Insufficient credits: need ${row.credit_cost} CR, have ${balance} CR`
    );
  }

  return new ServiceError(
    409,
    "BOOKING_CONFLICT",
    "Slot could not be reserved due to a concurrent update"
  );
}

/**
 * Concurrency-safe atomic booking engine using a single D1 DB.batch(...)
 * backed by UNIQUE(workspace_id, slot_id) on slot_reservations, partial UNIQUE
 * on active bookings, and serialized conditional SQL guards inside SQLite.
 */
export async function createBooking(
  db: D1Database,
  workspaceId: string,
  learnerId: string,
  input: CreateBookingInput,
  now: Date = new Date()
): Promise<BookingResult> {
  const nowIso = now.toISOString().replace(".000Z", "Z");
  const nowMs = now.getTime();

  // Fast pre-validation for crisp user-facing errors
  const target = await db
    .prepare(
      `SELECT
         o.id AS offer_id,
         o.title AS offer_title,
         o.status AS offer_status,
         o.mentor_id,
         o.credit_cost,
         s.id AS slot_id,
         s.starts_at,
         s.ends_at,
         s.status AS slot_status
       FROM offers o
       INNER JOIN slots s ON s.workspace_id = o.workspace_id AND s.offer_id = o.id
       WHERE o.workspace_id = ? AND o.id = ? AND s.id = ?
       LIMIT 1`
    )
    .bind(workspaceId, input.offerId, input.slotId)
    .first<OfferSlotCheckRow>();

  if (!target) {
    throw new ServiceError(404, "SLOT_NOT_FOUND", "Offer or slot not found");
  }
  if (target.offer_status !== "active") {
    throw new ServiceError(409, "OFFER_INACTIVE", "Offer is not active");
  }
  if (target.mentor_id === learnerId) {
    throw new ServiceError(
      409,
      "SELF_BOOKING_FORBIDDEN",
      "Cannot book your own skill offer"
    );
  }
  if (isSlotInPast(target.starts_at, nowMs)) {
    throw new ServiceError(409, "SLOT_IN_PAST", "Cannot book a slot in the past");
  }
  if (target.slot_status !== "open") {
    throw new ServiceError(409, "SLOT_OCCUPIED", "Selected slot is already occupied");
  }

  const reservationId = generateId("res");
  const bookingId = generateId("bk");
  const bookingCode = generateCode("BK");
  const entryId = generateId("we");
  const entryCode = generateCode("TX");
  const debitNote = `Booked: ${target.offer_title}`;

  try {
    const batchResults = await db.batch([
      // 1. Guarded atomic reservation — evaluates ALL 6 domain invariants inside SQLite's serialized transaction.
      db
        .prepare(
          `INSERT INTO slot_reservations (workspace_id, id, slot_id, member_id, booking_id, expires_at, created_at)
           SELECT s.workspace_id, ?, s.id, ?, NULL, s.starts_at, ?
           FROM slots s
           INNER JOIN offers o ON o.workspace_id = s.workspace_id AND o.id = s.offer_id
           WHERE s.workspace_id = ?
             AND s.id = ?
             AND s.offer_id = ?
             AND s.status = 'open'
             AND s.starts_at > ?
             AND o.status = 'active'
             AND o.mentor_id <> ?
             AND (
               SELECT COALESCE(SUM(w.amount_credits), 0)
               FROM wallet_entries w
               WHERE w.workspace_id = s.workspace_id AND w.member_id = ?
             ) >= o.credit_cost
             AND (
               SELECT COUNT(*)
               FROM bookings b
               WHERE b.workspace_id = s.workspace_id AND b.learner_id = ? AND b.status = 'booked'
             ) < ?
             AND NOT EXISTS (
               SELECT 1
               FROM bookings b2
               INNER JOIN slots s2 ON s2.workspace_id = b2.workspace_id AND s2.id = b2.slot_id
               WHERE b2.workspace_id = s.workspace_id
                 AND b2.learner_id = ?
                 AND b2.status = 'booked'
                 AND s2.starts_at < s.ends_at
                 AND s2.ends_at > s.starts_at
             )`
        )
        .bind(
          reservationId,
          learnerId,
          nowIso,
          workspaceId,
          input.slotId,
          input.offerId,
          nowIso,
          learnerId,
          learnerId,
          learnerId,
          MAX_ACTIVE_BOOKINGS,
          learnerId
        ),

      // 2. Insert booking ONLY if reservationId was inserted in statement 1
      db
        .prepare(
          `INSERT INTO bookings
           (workspace_id, id, booking_code, offer_id, slot_id, mentor_id, learner_id, credit_cost, status, note, created_at, updated_at)
           SELECT sr.workspace_id, ?, ?, s.offer_id, s.id, o.mentor_id, sr.member_id, o.credit_cost, 'booked', ?, ?, ?
           FROM slot_reservations sr
           INNER JOIN slots s ON s.workspace_id = sr.workspace_id AND s.id = sr.slot_id
           INNER JOIN offers o ON o.workspace_id = s.workspace_id AND o.id = s.offer_id
           WHERE sr.workspace_id = ? AND sr.id = ?`
        )
        .bind(
          bookingId,
          bookingCode,
          input.note ?? null,
          nowIso,
          nowIso,
          workspaceId,
          reservationId
        ),

      // 3. Mark slot booked ONLY if bookingId was inserted
      db
        .prepare(
          `UPDATE slots
           SET status = 'booked'
           WHERE workspace_id = ? AND id = ?
             AND EXISTS (SELECT 1 FROM bookings WHERE workspace_id = ? AND id = ?)`
        )
        .bind(workspaceId, input.slotId, workspaceId, bookingId),

      // 4. Link reservation to bookingId
      db
        .prepare(
          `UPDATE slot_reservations
           SET booking_id = ?
           WHERE workspace_id = ? AND id = ?
             AND EXISTS (SELECT 1 FROM bookings WHERE workspace_id = ? AND id = ?)`
        )
        .bind(bookingId, workspaceId, reservationId, workspaceId, bookingId),

      // 5. Deduct credits via ledger entry ONLY if bookingId was inserted
      db
        .prepare(
          `INSERT INTO wallet_entries
           (workspace_id, id, entry_code, member_id, booking_id, category, amount_credits, note, created_at)
           SELECT b.workspace_id, ?, ?, b.learner_id, b.id, 'booking_debit', -b.credit_cost, ?, ?
           FROM bookings b
           WHERE b.workspace_id = ? AND b.id = ?`
        )
        .bind(entryId, entryCode, debitNote, nowIso, workspaceId, bookingId),
    ]);

    const bookingChanges = Number(batchResults[1]?.meta?.changes ?? 0);
    if (bookingChanges !== 1) {
      throw await diagnoseBookingRejection(
        db,
        workspaceId,
        learnerId,
        input.offerId,
        input.slotId,
        now
      );
    }
  } catch (err) {
    if (err instanceof ServiceError) {
      throw err;
    }
    if (isConstraintError(err)) {
      throw await diagnoseBookingRejection(
        db,
        workspaceId,
        learnerId,
        input.offerId,
        input.slotId,
        now
      );
    }
    throw err;
  }

  const [booking, walletBalance] = await Promise.all([
    getBookingById(db, workspaceId, bookingId, learnerId, now),
    getMemberBalance(db, workspaceId, learnerId),
  ]);

  if (!booking) {
    throw new ServiceError(500, "BOOKING_LOAD_FAILED", "Booking could not be loaded");
  }

  return { booking, walletBalance };
}

/**
 * Concurrency-safe booking cancellation with 2-hour refund policy:
 * >= 2h before start: 100% refund
 * <  2h before start: floor(cost / 2)
 */
export async function cancelBooking(
  db: D1Database,
  workspaceId: string,
  learnerId: string,
  bookingId: string,
  now: Date = new Date()
): Promise<CancelBookingResult> {
  const nowIso = now.toISOString().replace(".000Z", "Z");
  const nowMs = now.getTime();

  const row = await db
    .prepare(
      `SELECT
         b.id,
         b.booking_code,
         b.offer_id,
         o.title AS offer_title,
         b.slot_id,
         s.starts_at,
         b.mentor_id,
         b.learner_id,
         b.credit_cost,
         b.status
       FROM bookings b
       INNER JOIN offers o ON o.workspace_id = b.workspace_id AND o.id = b.offer_id
       INNER JOIN slots s ON s.workspace_id = b.workspace_id AND s.id = b.slot_id
       WHERE b.workspace_id = ? AND b.id = ?
       LIMIT 1`
    )
    .bind(workspaceId, bookingId)
    .first<BookingCoreRow>();

  if (!row) {
    throw new ServiceError(404, "BOOKING_NOT_FOUND", "Booking not found");
  }

  if (row.learner_id !== learnerId) {
    throw new ServiceError(
      403,
      "FORBIDDEN",
      "Only the learner can cancel this booking"
    );
  }

  if (row.status === "completed") {
    throw new ServiceError(
      409,
      "BOOKING_COMPLETED",
      "Completed sessions cannot be cancelled"
    );
  }

  if (row.status === "cancelled") {
    throw new ServiceError(
      409,
      "BOOKING_ALREADY_CANCELLED",
      "Booking is already cancelled"
    );
  }

  const { refundCredits, refundPolicy } = calculateCancellationRefund(
    Number(row.credit_cost),
    row.starts_at,
    nowMs
  );

  const entryId = generateId("we");
  const entryCode = generateCode("TX");
  const refundNote =
    refundPolicy === "full"
      ? `Full refund: ${row.offer_title}`
      : `Late cancel 50% refund: ${row.offer_title}`;

  const results = await db.batch([
    // 1. Conditional status flip: only succeeds once when status = 'booked'
    db
      .prepare(
        `UPDATE bookings
         SET status = 'cancelled', updated_at = ?
         WHERE workspace_id = ? AND id = ? AND learner_id = ? AND status = 'booked'`
      )
      .bind(nowIso, workspaceId, bookingId, learnerId),

    // 2. Release slot ONLY if this booking still holds the active reservation
    db
      .prepare(
        `UPDATE slots
         SET status = 'open'
         WHERE workspace_id = ? AND id = ?
           AND EXISTS (
             SELECT 1 FROM slot_reservations
             WHERE workspace_id = ? AND slot_id = ? AND booking_id = ?
           )`
      )
      .bind(workspaceId, row.slot_id, workspaceId, row.slot_id, bookingId),

    // 3. Delete slot reservation for this booking
    db
      .prepare(
        `DELETE FROM slot_reservations
         WHERE workspace_id = ? AND slot_id = ? AND booking_id = ?`
      )
      .bind(workspaceId, row.slot_id, bookingId),

    // 4. Insert idempotent refund ledger entry (UNIQUE partial index blocks duplicates)
    db
      .prepare(
        `INSERT OR IGNORE INTO wallet_entries
         (workspace_id, id, entry_code, member_id, booking_id, category, amount_credits, note, created_at)
         SELECT b.workspace_id, ?, ?, b.learner_id, b.id, 'booking_refund', ?, ?, ?
         FROM bookings b
         WHERE b.workspace_id = ? AND b.id = ? AND b.status = 'cancelled'`
      )
      .bind(
        entryId,
        entryCode,
        refundCredits,
        refundNote,
        nowIso,
        workspaceId,
        bookingId
      ),
  ]);

  const updatedRows = Number(results[0]?.meta?.changes ?? 0);
  if (updatedRows !== 1) {
    throw new ServiceError(
      409,
      "BOOKING_ALREADY_CANCELLED",
      "Booking was already cancelled or completed"
    );
  }

  const walletBalance = await getMemberBalance(db, workspaceId, learnerId);
  return {
    bookingId: row.id,
    bookingCode: row.booking_code,
    refundCredits,
    refundPolicy,
    walletBalance,
  };
}

/**
 * Concurrency-safe mentor session completion.
 * Only permitted for mentor-owned booked sessions whose start time has passed.
 */
export async function completeBooking(
  db: D1Database,
  workspaceId: string,
  mentorId: string,
  bookingId: string,
  now: Date = new Date()
): Promise<CompleteSessionResult> {
  const nowIso = now.toISOString().replace(".000Z", "Z");
  const nowMs = now.getTime();

  const row = await db
    .prepare(
      `SELECT
         b.id,
         b.booking_code,
         b.offer_id,
         o.title AS offer_title,
         b.slot_id,
         s.starts_at,
         b.mentor_id,
         b.learner_id,
         b.credit_cost,
         b.status
       FROM bookings b
       INNER JOIN offers o ON o.workspace_id = b.workspace_id AND o.id = b.offer_id
       INNER JOIN slots s ON s.workspace_id = b.workspace_id AND s.id = b.slot_id
       WHERE b.workspace_id = ? AND b.id = ?
       LIMIT 1`
    )
    .bind(workspaceId, bookingId)
    .first<BookingCoreRow>();

  if (!row) {
    throw new ServiceError(404, "BOOKING_NOT_FOUND", "Booking not found");
  }

  if (row.mentor_id !== mentorId) {
    throw new ServiceError(
      403,
      "FORBIDDEN",
      "Only the session mentor can mark completion"
    );
  }

  if (row.status === "cancelled") {
    throw new ServiceError(
      409,
      "BOOKING_CANCELLED",
      "Cancelled sessions cannot be completed"
    );
  }

  if (row.status === "completed") {
    throw new ServiceError(
      409,
      "BOOKING_ALREADY_COMPLETED",
      "Session is already completed"
    );
  }

  if (Date.parse(row.starts_at) > nowMs) {
    throw new ServiceError(
      409,
      "SESSION_NOT_STARTED",
      "Cannot complete a session before its scheduled start time"
    );
  }

  const entryId = generateId("we");
  const entryCode = generateCode("TX");
  const earningNote = `Teaching credit: ${row.offer_title}`;

  const results = await db.batch([
    // 1. Conditional transition to completed (checks status = 'booked' AND start time passed)
    db
      .prepare(
        `UPDATE bookings
         SET status = 'completed', updated_at = ?
         WHERE workspace_id = ?
           AND id = ?
           AND mentor_id = ?
           AND status = 'booked'
           AND EXISTS (
             SELECT 1 FROM slots s
             WHERE s.workspace_id = bookings.workspace_id
               AND s.id = bookings.slot_id
               AND s.starts_at <= ?
           )`
      )
      .bind(nowIso, workspaceId, bookingId, mentorId, nowIso),

    // 2. Idempotent mentor earning ledger entry
    db
      .prepare(
        `INSERT OR IGNORE INTO wallet_entries
         (workspace_id, id, entry_code, member_id, booking_id, category, amount_credits, note, created_at)
         SELECT b.workspace_id, ?, ?, b.mentor_id, b.id, 'teaching_credit', b.credit_cost, ?, ?
         FROM bookings b
         WHERE b.workspace_id = ? AND b.id = ? AND b.status = 'completed'`
      )
      .bind(entryId, entryCode, earningNote, nowIso, workspaceId, bookingId),
  ]);

  const updatedRows = Number(results[0]?.meta?.changes ?? 0);
  if (updatedRows !== 1) {
    throw new ServiceError(
      409,
      "BOOKING_ALREADY_COMPLETED",
      "Session was already completed or cancelled"
    );
  }

  const walletBalance = await getMemberBalance(db, workspaceId, mentorId);
  return {
    bookingId: row.id,
    bookingCode: row.booking_code,
    earnedCredits: Number(row.credit_cost),
    walletBalance,
  };
}

/**
 * Concurrency-safe single rating submission for a completed learner session.
 */
export async function submitBookingRating(
  db: D1Database,
  workspaceId: string,
  learnerId: string,
  bookingId: string,
  input: SubmitRatingInput,
  now: Date = new Date()
): Promise<SubmitRatingResult> {
  const nowIso = now.toISOString().replace(".000Z", "Z");

  const row = await db
    .prepare(
      `SELECT
         b.id,
         b.booking_code,
         b.offer_id,
         o.title AS offer_title,
         b.slot_id,
         s.starts_at,
         b.mentor_id,
         b.learner_id,
         b.credit_cost,
         b.status
       FROM bookings b
       INNER JOIN offers o ON o.workspace_id = b.workspace_id AND o.id = b.offer_id
       INNER JOIN slots s ON s.workspace_id = b.workspace_id AND s.id = b.slot_id
       WHERE b.workspace_id = ? AND b.id = ?
       LIMIT 1`
    )
    .bind(workspaceId, bookingId)
    .first<BookingCoreRow>();

  if (!row) {
    throw new ServiceError(404, "BOOKING_NOT_FOUND", "Booking not found");
  }

  if (row.learner_id !== learnerId) {
    throw new ServiceError(
      403,
      "FORBIDDEN",
      "Only the learner can rate this session"
    );
  }

  if (row.status !== "completed") {
    throw new ServiceError(
      409,
      "RATING_NOT_ALLOWED",
      "Ratings are only allowed for completed sessions"
    );
  }

  const ratingId = generateId("rat");
  const commentText =
    input.comment && input.comment.trim().length > 0
      ? input.comment.trim()
      : "Completed session rating.";

  try {
    const insertResult = await db
      .prepare(
        `INSERT INTO ratings
         (workspace_id, id, offer_id, booking_id, rater_id, score, comment, created_at)
         SELECT b.workspace_id, ?, b.offer_id, b.id, b.learner_id, ?, ?, ?
         FROM bookings b
         WHERE b.workspace_id = ? AND b.id = ? AND b.learner_id = ? AND b.status = 'completed'`
      )
      .bind(
        ratingId,
        input.score,
        commentText,
        nowIso,
        workspaceId,
        bookingId,
        learnerId
      )
      .run();

    if (Number(insertResult.meta?.changes ?? 0) !== 1) {
      throw new ServiceError(
        409,
        "RATING_NOT_ALLOWED",
        "Session is not eligible for rating"
      );
    }
  } catch (err) {
    if (err instanceof ServiceError) {
      throw err;
    }
    if (isConstraintError(err)) {
      throw new ServiceError(
        409,
        "ALREADY_RATED",
        "You have already rated this session"
      );
    }
    throw err;
  }

  const [ratingRow, aggRow] = await Promise.all([
    db
      .prepare(
        `SELECT
           r.id,
           r.offer_id,
           r.booking_id,
           r.rater_id,
           m.name AS rater_name,
           m.avatar_code AS rater_avatar_code,
           m.accent_color AS rater_accent_color,
           r.score,
           r.comment,
           r.created_at
         FROM ratings r
         INNER JOIN members m ON m.workspace_id = r.workspace_id AND m.id = r.rater_id
         WHERE r.workspace_id = ? AND r.id = ?
         LIMIT 1`
      )
      .bind(workspaceId, ratingId)
      .first<{
        id: string;
        offer_id: string;
        booking_id: string | null;
        rater_id: string;
        rater_name: string;
        rater_avatar_code: string;
        rater_accent_color: string;
        score: number;
        comment: string;
        created_at: string;
      }>(),
    db
      .prepare(
        `SELECT AVG(score) AS avg_score, COUNT(*) AS cnt
         FROM ratings
         WHERE workspace_id = ? AND offer_id = ?`
      )
      .bind(workspaceId, row.offer_id)
      .first<{ avg_score: number; cnt: number }>(),
  ]);

  if (!ratingRow) {
    throw new ServiceError(500, "RATING_LOAD_FAILED", "Rating could not be loaded");
  }

  const rating: RatingItem = {
    id: ratingRow.id,
    offerId: ratingRow.offer_id,
    bookingId: ratingRow.booking_id,
    raterId: ratingRow.rater_id,
    raterName: ratingRow.rater_name,
    raterAvatarCode: ratingRow.rater_avatar_code,
    raterAccentColor: ratingRow.rater_accent_color,
    score: Number(ratingRow.score),
    comment: ratingRow.comment,
    createdAt: ratingRow.created_at,
  };

  return {
    rating,
    offerAverageRating: Number(Number(aggRow?.avg_score ?? input.score).toFixed(2)),
    offerRatingCount: Number(aggRow?.cnt ?? 1),
  };
}
