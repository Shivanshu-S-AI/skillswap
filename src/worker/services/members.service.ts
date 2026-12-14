import type { MemberSummary } from "../../shared/types";

interface MemberRow {
  id: string;
  handle: string;
  name: string;
  department: string;
  year_label: string;
  bio: string;
  avatar_code: string;
  accent_color: string;
  credit_balance: number;
  offer_count: number;
}

function mapMemberRow(row: MemberRow): MemberSummary {
  return {
    id: row.id,
    handle: row.handle,
    name: row.name,
    department: row.department,
    yearLabel: row.year_label,
    bio: row.bio,
    avatarCode: row.avatar_code,
    accentColor: row.accent_color,
    creditBalance: Number(row.credit_balance ?? 0),
    offerCount: Number(row.offer_count ?? 0),
  };
}

const MEMBER_SELECT_SQL = `
  SELECT
    m.id,
    m.handle,
    m.name,
    m.department,
    m.year_label,
    m.bio,
    m.avatar_code,
    m.accent_color,
    COALESCE((
      SELECT SUM(w.amount_credits)
      FROM wallet_entries w
      WHERE w.workspace_id = m.workspace_id AND w.member_id = m.id
    ), 0) AS credit_balance,
    COALESCE((
      SELECT COUNT(*)
      FROM offers o
      WHERE o.workspace_id = m.workspace_id AND o.mentor_id = m.id AND o.status = 'active'
    ), 0) AS offer_count
  FROM members m
`;

export async function listMembers(
  db: D1Database,
  workspaceId: string
): Promise<MemberSummary[]> {
  const result = await db
    .prepare(`${MEMBER_SELECT_SQL} WHERE m.workspace_id = ? ORDER BY m.created_at ASC`)
    .bind(workspaceId)
    .all<MemberRow>();
  return (result.results ?? []).map(mapMemberRow);
}

export async function getMemberById(
  db: D1Database,
  workspaceId: string,
  id: string
): Promise<MemberSummary | null> {
  const row = await db
    .prepare(`${MEMBER_SELECT_SQL} WHERE m.workspace_id = ? AND m.id = ? LIMIT 1`)
    .bind(workspaceId, id)
    .first<MemberRow>();
  return row ? mapMemberRow(row) : null;
}

export async function memberExists(
  db: D1Database,
  workspaceId: string,
  id: string
): Promise<boolean> {
  const row = await db
    .prepare("SELECT id FROM members WHERE workspace_id = ? AND id = ? LIMIT 1")
    .bind(workspaceId, id)
    .first<{ id: string }>();
  return Boolean(row);
}
