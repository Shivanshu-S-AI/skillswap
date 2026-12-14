import type {
  CreateOfferInput,
  OfferCategory,
  OfferLevel,
  OfferListQuery,
} from "../../shared/schemas";
import type {
  OfferDetail,
  OfferSummary,
  RatingItem,
  SlotItem,
} from "../../shared/types";
import { ServiceError, generateId, isSlotInPast } from "../domain/rules";

interface OfferRow {
  id: string;
  serial_code: string;
  mentor_id: string;
  mentor_name: string;
  mentor_handle: string;
  mentor_department: string;
  mentor_avatar_code: string;
  mentor_accent_color: string;
  mentor_year_label?: string;
  mentor_bio?: string;
  title: string;
  summary: string;
  category: OfferCategory;
  level: OfferLevel;
  duration_minutes: 30 | 60;
  credit_cost: number;
  is_featured: number;
  status: "active" | "paused" | "archived";
  average_rating: number | null;
  rating_count: number;
  open_slot_count: number;
  total_slot_count: number;
  next_slot_at: string | null;
}

interface SlotRow {
  id: string;
  offer_id: string;
  starts_at: string;
  ends_at: string;
  status: "open" | "reserved" | "booked" | "cancelled";
}

interface RatingRow {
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
}

function mapOfferRow(row: OfferRow): OfferSummary {
  const openSlotCount = Number(row.open_slot_count ?? 0);
  return {
    id: row.id,
    serialCode: row.serial_code,
    mentorId: row.mentor_id,
    mentorName: row.mentor_name,
    mentorHandle: row.mentor_handle,
    mentorDepartment: row.mentor_department,
    mentorAvatarCode: row.mentor_avatar_code,
    mentorAccentColor: row.mentor_accent_color,
    title: row.title,
    summary: row.summary,
    category: row.category,
    level: row.level,
    durationMinutes: row.duration_minutes,
    creditCost: Number(row.credit_cost),
    isFeatured: row.is_featured === 1,
    status: row.status,
    averageRating:
      row.average_rating !== null && row.average_rating !== undefined
        ? Number(Number(row.average_rating).toFixed(2))
        : null,
    ratingCount: Number(row.rating_count ?? 0),
    openSlotCount,
    totalSlotCount: Number(row.total_slot_count ?? 0),
    nextSlotAt: row.next_slot_at ?? null,
    isFullyBooked: openSlotCount === 0,
  };
}

function buildOfferAggregateSelect(): string {
  return `
    SELECT
      o.id,
      o.serial_code,
      o.mentor_id,
      m.name AS mentor_name,
      m.handle AS mentor_handle,
      m.department AS mentor_department,
      m.avatar_code AS mentor_avatar_code,
      m.accent_color AS mentor_accent_color,
      m.year_label AS mentor_year_label,
      m.bio AS mentor_bio,
      o.title,
      o.summary,
      o.category,
      o.level,
      o.duration_minutes,
      o.credit_cost,
      o.is_featured,
      o.status,
      (SELECT AVG(r.score) FROM ratings r WHERE r.workspace_id = o.workspace_id AND r.offer_id = o.id) AS average_rating,
      (SELECT COUNT(*) FROM ratings r WHERE r.workspace_id = o.workspace_id AND r.offer_id = o.id) AS rating_count,
      (SELECT COUNT(*) FROM slots s WHERE s.workspace_id = o.workspace_id AND s.offer_id = o.id AND s.status = 'open' AND s.starts_at > ?) AS open_slot_count,
      (SELECT COUNT(*) FROM slots s WHERE s.workspace_id = o.workspace_id AND s.offer_id = o.id) AS total_slot_count,
      (SELECT MIN(s.starts_at) FROM slots s WHERE s.workspace_id = o.workspace_id AND s.offer_id = o.id AND s.status = 'open' AND s.starts_at > ?) AS next_slot_at
    FROM offers o
    INNER JOIN members m ON m.workspace_id = o.workspace_id AND m.id = o.mentor_id
  `;
}

function resolveOrderBy(sort: OfferListQuery["sort"] = "featured"): string {
  switch (sort) {
    case "cost_asc":
      return "ORDER BY o.credit_cost ASC, COALESCE(average_rating, 0) DESC, o.serial_code ASC";
    case "cost_desc":
      return "ORDER BY o.credit_cost DESC, COALESCE(average_rating, 0) DESC, o.serial_code ASC";
    case "rating_desc":
      return "ORDER BY COALESCE(average_rating, 0) DESC, rating_count DESC, o.serial_code ASC";
    case "featured":
    default:
      return "ORDER BY o.is_featured DESC, (open_slot_count > 0) DESC, COALESCE(average_rating, 0) DESC, o.created_at DESC, o.serial_code ASC";
  }
}

export async function listOffers(
  db: D1Database,
  workspaceId: string,
  query: Partial<OfferListQuery>,
  now: Date = new Date()
): Promise<OfferSummary[]> {
  const nowIso = now.toISOString().replace(".000Z", "Z");
  const conditions: string[] = ["o.workspace_id = ?", "o.status = 'active'"];
  const params: Array<string | number> = [nowIso, nowIso, workspaceId];

  if (query.q) {
    const pattern = `%${query.q.toLowerCase()}%`;
    conditions.push("(LOWER(o.title) LIKE ? OR LOWER(m.name) LIKE ?)");
    params.push(pattern, pattern);
  }

  if (query.category) {
    conditions.push("o.category = ?");
    params.push(query.category);
  }

  if (query.level) {
    conditions.push("o.level = ?");
    params.push(query.level);
  }

  if (query.featured !== undefined) {
    conditions.push("o.is_featured = ?");
    params.push(query.featured ? 1 : 0);
  }

  if (query.mentorId) {
    conditions.push("o.mentor_id = ?");
    params.push(query.mentorId);
  }

  const sqlQuery = `
    ${buildOfferAggregateSelect()}
    WHERE ${conditions.join(" AND ")}
    ${resolveOrderBy(query.sort)}
  `;

  const result = await db
    .prepare(sqlQuery)
    .bind(...params)
    .all<OfferRow>();

  return (result.results ?? []).map(mapOfferRow);
}

export async function getOfferDetail(
  db: D1Database,
  workspaceId: string,
  id: string,
  now: Date = new Date()
): Promise<OfferDetail | null> {
  const nowIso = now.toISOString().replace(".000Z", "Z");
  const nowMs = now.getTime();

  const offerRow = await db
    .prepare(
      `${buildOfferAggregateSelect()} WHERE o.workspace_id = ? AND o.id = ? LIMIT 1`
    )
    .bind(nowIso, nowIso, workspaceId, id)
    .first<OfferRow>();

  if (!offerRow) {
    return null;
  }

  const [slotsResult, ratingsResult] = await db.batch([
    db
      .prepare(
        `SELECT id, offer_id, starts_at, ends_at, status
         FROM slots
         WHERE workspace_id = ? AND offer_id = ?
         ORDER BY starts_at ASC`
      )
      .bind(workspaceId, id),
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
         WHERE r.workspace_id = ? AND r.offer_id = ?
         ORDER BY r.created_at DESC`
      )
      .bind(workspaceId, id),
  ]);

  const slotRows = (slotsResult.results ?? []) as SlotRow[];
  const ratingRows = (ratingsResult.results ?? []) as RatingRow[];

  const slots: SlotItem[] = slotRows.map((s) => ({
    id: s.id,
    offerId: s.offer_id,
    startsAt: s.starts_at,
    endsAt: s.ends_at,
    status: s.status,
    isPast: isSlotInPast(s.starts_at, nowMs),
  }));

  const ratings: RatingItem[] = ratingRows.map((r) => ({
    id: r.id,
    offerId: r.offer_id,
    bookingId: r.booking_id,
    raterId: r.rater_id,
    raterName: r.rater_name,
    raterAvatarCode: r.rater_avatar_code,
    raterAccentColor: r.rater_accent_color,
    score: Number(r.score),
    comment: r.comment,
    createdAt: r.created_at,
  }));

  return {
    ...mapOfferRow(offerRow),
    mentorYearLabel: offerRow.mentor_year_label ?? "",
    mentorBio: offerRow.mentor_bio ?? "",
    slots,
    ratings,
  };
}

export async function listOfferSlots(
  db: D1Database,
  workspaceId: string,
  offerId: string,
  now: Date = new Date()
): Promise<SlotItem[] | null> {
  const offerExists = await db
    .prepare("SELECT id FROM offers WHERE workspace_id = ? AND id = ? LIMIT 1")
    .bind(workspaceId, offerId)
    .first<{ id: string }>();

  if (!offerExists) {
    return null;
  }

  const nowMs = now.getTime();
  const result = await db
    .prepare(
      `SELECT id, offer_id, starts_at, ends_at, status
       FROM slots
       WHERE workspace_id = ? AND offer_id = ?
       ORDER BY starts_at ASC`
    )
    .bind(workspaceId, offerId)
    .all<SlotRow>();

  return (result.results ?? []).map((s) => ({
    id: s.id,
    offerId: s.offer_id,
    startsAt: s.starts_at,
    endsAt: s.ends_at,
    status: s.status,
    isPast: isSlotInPast(s.starts_at, nowMs),
  }));
}

export async function createOffer(
  db: D1Database,
  workspaceId: string,
  mentorId: string,
  input: CreateOfferInput,
  now: Date = new Date()
): Promise<OfferDetail> {
  const nowMs = now.getTime();
  const normalizedSlots: Array<{ startsAt: string; endsAt: string }> = [];
  const seenStarts = new Set<string>();

  for (const rawStart of input.slots) {
    const parsedMs = Date.parse(rawStart);
    if (Number.isNaN(parsedMs)) {
      throw new ServiceError(400, "INVALID_SLOT", "Malformed slot timestamp");
    }
    if (parsedMs <= nowMs) {
      throw new ServiceError(
        400,
        "SLOT_IN_PAST",
        "All offer slots must be scheduled in the future"
      );
    }

    const startsAt = new Date(parsedMs).toISOString().replace(".000Z", "Z");
    if (seenStarts.has(startsAt)) {
      throw new ServiceError(400, "DUPLICATE_SLOT", "Duplicate slot timestamp");
    }
    seenStarts.add(startsAt);

    const endsAt = new Date(parsedMs + input.durationMinutes * 60_000)
      .toISOString()
      .replace(".000Z", "Z");
    normalizedSlots.push({ startsAt, endsAt });
  }

  if (normalizedSlots.length === 0) {
    throw new ServiceError(
      400,
      "SLOTS_REQUIRED",
      "At least one valid future slot is required"
    );
  }

  // Generate sequential serial code within this workspace
  const countRow = await db
    .prepare("SELECT COUNT(*) AS cnt FROM offers WHERE workspace_id = ?")
    .bind(workspaceId)
    .first<{ cnt: number }>();

  const nextNum = 101 + Number(countRow?.cnt ?? 0);
  const serialCode = `EX-${nextNum}`;
  const offerId = generateId("off");
  const createdAt = now.toISOString().replace(".000Z", "Z");

  const statements: D1PreparedStatement[] = [
    db
      .prepare(
        `INSERT INTO offers
         (workspace_id, id, serial_code, mentor_id, title, summary, category, level, duration_minutes, credit_cost, is_featured, status, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 'active', ?)`
      )
      .bind(
        workspaceId,
        offerId,
        serialCode,
        mentorId,
        input.title,
        input.summary,
        input.category,
        input.level,
        input.durationMinutes,
        input.creditCost,
        createdAt
      ),
  ];

  for (const slot of normalizedSlots) {
    statements.push(
      db
        .prepare(
          `INSERT INTO slots (workspace_id, id, offer_id, starts_at, ends_at, status, created_at)
           VALUES (?, ?, ?, ?, ?, 'open', ?)`
        )
        .bind(
          workspaceId,
          generateId("sl"),
          offerId,
          slot.startsAt,
          slot.endsAt,
          createdAt
        )
    );
  }

  await db.batch(statements);

  const created = await getOfferDetail(db, workspaceId, offerId, now);
  if (!created) {
    throw new ServiceError(500, "OFFER_CREATE_FAILED", "Created offer could not be loaded");
  }
  return created;
}

export async function listRecommendedOffers(
  db: D1Database,
  workspaceId: string,
  memberId: string,
  now: Date = new Date()
): Promise<OfferSummary[]> {
  const catRows = await db
    .prepare(
      `SELECT DISTINCT o.category
       FROM bookings b
       INNER JOIN offers o ON o.workspace_id = b.workspace_id AND o.id = b.offer_id
       WHERE b.workspace_id = ? AND b.learner_id = ? AND b.status IN ('booked', 'completed')`
    )
    .bind(workspaceId, memberId)
    .all<{ category: OfferCategory }>();

  const categories = (catRows.results ?? []).map((r) => r.category);
  if (categories.length === 0) {
    return [];
  }

  const all = await listOffers(db, workspaceId, { sort: "rating_desc" }, now);
  return all
    .filter(
      (o) =>
        o.mentorId !== memberId &&
        !o.isFullyBooked &&
        categories.includes(o.category)
    )
    .slice(0, 3);
}
