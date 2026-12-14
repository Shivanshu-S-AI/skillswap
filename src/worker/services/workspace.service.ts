import type { WorkspaceState } from "../../shared/types";
import {
  DEFAULT_ACTIVE_MEMBER_ID,
  SEED_MEMBERS,
  SEED_OFFERS,
  SEED_RATINGS,
  SEED_SLOT_SPECS,
  computeSeedSlotTimes,
} from "../db/seed-data";
import { ServiceError } from "../domain/rules";
import { listMembers } from "./members.service";

export interface WorkspaceRecord {
  id: string;
  activeMemberId: string;
}

interface WorkspaceRow {
  id: string;
  active_member_id: string;
}

function buildSeedStatements(
  db: D1Database,
  workspaceId: string,
  now: Date = new Date()
): D1PreparedStatement[] {
  const statements: D1PreparedStatement[] = [];

  for (const m of SEED_MEMBERS) {
    statements.push(
      db
        .prepare(
          `INSERT OR IGNORE INTO members
           (workspace_id, id, handle, name, department, year_label, bio, avatar_code, accent_color, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .bind(
          workspaceId,
          m.id,
          m.handle,
          m.name,
          m.department,
          m.yearLabel,
          m.bio,
          m.avatarCode,
          m.accentColor,
          m.createdAt
        )
    );
    statements.push(
      db
        .prepare(
          `INSERT OR IGNORE INTO wallet_entries
           (workspace_id, id, entry_code, member_id, booking_id, category, amount_credits, note, created_at)
           VALUES (?, ?, ?, ?, NULL, 'initial_grant', 10, 'Initial campus exchange grant', ?)`
        )
        .bind(workspaceId, m.entryId, m.entryCode, m.id, m.createdAt)
    );
  }

  for (const o of SEED_OFFERS) {
    statements.push(
      db
        .prepare(
          `INSERT OR IGNORE INTO offers
           (workspace_id, id, serial_code, mentor_id, title, summary, category, level, duration_minutes, credit_cost, is_featured, status, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active', ?)`
        )
        .bind(
          workspaceId,
          o.id,
          o.serialCode,
          o.mentorId,
          o.title,
          o.summary,
          o.category,
          o.level,
          o.durationMinutes,
          o.creditCost,
          o.isFeatured,
          o.createdAt
        )
    );
  }

  for (const spec of SEED_SLOT_SPECS) {
    const { startsAt, endsAt } = computeSeedSlotTimes(spec, now);
    statements.push(
      db
        .prepare(
          `INSERT OR IGNORE INTO slots
           (workspace_id, id, offer_id, starts_at, ends_at, status)
           VALUES (?, ?, ?, ?, ?, ?)`
        )
        .bind(workspaceId, spec.id, spec.offerId, startsAt, endsAt, spec.status)
    );
  }

  for (const r of SEED_RATINGS) {
    statements.push(
      db
        .prepare(
          `INSERT OR IGNORE INTO ratings
           (workspace_id, id, offer_id, booking_id, rater_id, score, comment, created_at)
           VALUES (?, ?, ?, NULL, ?, ?, ?, ?)`
        )
        .bind(
          workspaceId,
          r.id,
          r.offerId,
          r.raterId,
          r.score,
          r.comment,
          r.createdAt
        )
    );
  }

  return statements;
}

export async function ensureWorkspace(
  db: D1Database,
  existingWorkspaceId?: string | null
): Promise<{ workspace: WorkspaceRecord; created: boolean }> {
  if (
    existingWorkspaceId &&
    /^[a-zA-Z0-9_-]{8,64}$/.test(existingWorkspaceId)
  ) {
    const row = await db
      .prepare("SELECT id, active_member_id FROM workspaces WHERE id = ? LIMIT 1")
      .bind(existingWorkspaceId)
      .first<WorkspaceRow>();

    if (row) {
      return {
        workspace: { id: row.id, activeMemberId: row.active_member_id },
        created: false,
      };
    }
  }

  const workspaceId = crypto.randomUUID();
  const now = new Date();
  const nowIso = now.toISOString().replace(".000Z", "Z");

  await db.batch([
    db
      .prepare(
        `INSERT INTO workspaces (id, active_member_id, created_at, updated_at)
         VALUES (?, ?, ?, ?)`
      )
      .bind(workspaceId, DEFAULT_ACTIVE_MEMBER_ID, nowIso, nowIso),
    ...buildSeedStatements(db, workspaceId, now),
  ]);

  return {
    workspace: { id: workspaceId, activeMemberId: DEFAULT_ACTIVE_MEMBER_ID },
    created: true,
  };
}

export async function getWorkspaceState(
  db: D1Database,
  workspace: WorkspaceRecord
): Promise<WorkspaceState> {
  const members = await listMembers(db, workspace.id);
  const activeMember =
    members.find((m) => m.id === workspace.activeMemberId) ?? members[0];

  if (!activeMember) {
    throw new ServiceError(500, "WORKSPACE_CORRUPT", "Workspace has no members");
  }

  return {
    workspaceId: workspace.id,
    activeMember,
    members,
  };
}

export async function switchWorkspaceMember(
  db: D1Database,
  workspaceId: string,
  memberId: string
): Promise<WorkspaceState> {
  const member = await db
    .prepare("SELECT id FROM members WHERE workspace_id = ? AND id = ? LIMIT 1")
    .bind(workspaceId, memberId)
    .first<{ id: string }>();

  if (!member) {
    throw new ServiceError(404, "MEMBER_NOT_FOUND", "Demo member not found");
  }

  const nowIso = new Date().toISOString().replace(".000Z", "Z");
  await db
    .prepare(
      "UPDATE workspaces SET active_member_id = ?, updated_at = ? WHERE id = ?"
    )
    .bind(memberId, nowIso, workspaceId)
    .run();

  return getWorkspaceState(db, { id: workspaceId, activeMemberId: memberId });
}

export async function resetWorkspace(
  db: D1Database,
  workspaceId: string
): Promise<WorkspaceState> {
  const now = new Date();
  const nowIso = now.toISOString().replace(".000Z", "Z");

  // Single atomic D1 batch: wipe only this workspace's rows in FK order, then re-seed cleanly.
  await db.batch([
    db.prepare("DELETE FROM ratings WHERE workspace_id = ?").bind(workspaceId),
    db.prepare("DELETE FROM wallet_entries WHERE workspace_id = ?").bind(workspaceId),
    db.prepare("DELETE FROM slot_reservations WHERE workspace_id = ?").bind(workspaceId),
    db.prepare("DELETE FROM bookings WHERE workspace_id = ?").bind(workspaceId),
    db.prepare("DELETE FROM slots WHERE workspace_id = ?").bind(workspaceId),
    db.prepare("DELETE FROM offers WHERE workspace_id = ?").bind(workspaceId),
    db.prepare("DELETE FROM members WHERE workspace_id = ?").bind(workspaceId),
    db
      .prepare(
        "UPDATE workspaces SET active_member_id = ?, updated_at = ? WHERE id = ?"
      )
      .bind(DEFAULT_ACTIVE_MEMBER_ID, nowIso, workspaceId),
    ...buildSeedStatements(db, workspaceId, now),
  ]);

  return getWorkspaceState(db, {
    id: workspaceId,
    activeMemberId: DEFAULT_ACTIVE_MEMBER_ID,
  });
}
