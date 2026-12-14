import type { WalletEntryCategory } from "../../shared/schemas";
import type { WalletEntryItem, WalletSummary } from "../../shared/types";
import { memberExists } from "./members.service";

interface WalletRow {
  id: string;
  entry_code: string;
  member_id: string;
  booking_id: string | null;
  booking_code: string | null;
  offer_id: string | null;
  offer_title: string | null;
  category: WalletEntryCategory;
  amount_credits: number;
  note: string;
  created_at: string;
}

interface WalletAggregateRow {
  balance_credits: number | null;
  total_earned: number | null;
  total_spent: number | null;
  total_refunded: number | null;
  total_granted: number | null;
  entry_count: number | null;
}

export async function getMemberBalance(
  db: D1Database,
  workspaceId: string,
  memberId: string
): Promise<number> {
  const row = await db
    .prepare(
      `SELECT COALESCE(SUM(amount_credits), 0) AS balance
       FROM wallet_entries
       WHERE workspace_id = ? AND member_id = ?`
    )
    .bind(workspaceId, memberId)
    .first<{ balance: number }>();

  return Number(row?.balance ?? 0);
}

export async function getMemberWallet(
  db: D1Database,
  workspaceId: string,
  memberId: string,
  category?: WalletEntryCategory
): Promise<WalletSummary | null> {
  const exists = await memberExists(db, workspaceId, memberId);
  if (!exists) {
    return null;
  }

  const aggregateQuery = db
    .prepare(
      `SELECT
         COALESCE(SUM(amount_credits), 0) AS balance_credits,
         COALESCE(SUM(CASE WHEN category = 'teaching_credit' THEN amount_credits ELSE 0 END), 0) AS total_earned,
         COALESCE(SUM(CASE WHEN category = 'booking_debit' THEN ABS(amount_credits) ELSE 0 END), 0) AS total_spent,
         COALESCE(SUM(CASE WHEN category = 'booking_refund' THEN amount_credits ELSE 0 END), 0) AS total_refunded,
         COALESCE(SUM(CASE WHEN category = 'initial_grant' THEN amount_credits ELSE 0 END), 0) AS total_granted,
         COUNT(*) AS entry_count
       FROM wallet_entries
       WHERE workspace_id = ? AND member_id = ?`
    )
    .bind(workspaceId, memberId);

  const baseSelect = `
    SELECT
      w.id,
      w.entry_code,
      w.member_id,
      w.booking_id,
      b.booking_code,
      b.offer_id,
      o.title AS offer_title,
      w.category,
      w.amount_credits,
      w.note,
      w.created_at
    FROM wallet_entries w
    LEFT JOIN bookings b ON b.workspace_id = w.workspace_id AND b.id = w.booking_id
    LEFT JOIN offers o ON o.workspace_id = b.workspace_id AND o.id = b.offer_id
  `;

  const entriesQuery = category
    ? db
        .prepare(
          `${baseSelect}
           WHERE w.workspace_id = ? AND w.member_id = ? AND w.category = ?
           ORDER BY w.created_at DESC, w.entry_code DESC`
        )
        .bind(workspaceId, memberId, category)
    : db
        .prepare(
          `${baseSelect}
           WHERE w.workspace_id = ? AND w.member_id = ?
           ORDER BY w.created_at DESC, w.entry_code DESC`
        )
        .bind(workspaceId, memberId);

  const [aggResult, entriesResult] = await db.batch([aggregateQuery, entriesQuery]);
  const agg = ((aggResult.results ?? [])[0] ?? {}) as WalletAggregateRow;
  const rows = (entriesResult.results ?? []) as WalletRow[];

  const entries: WalletEntryItem[] = rows.map((row) => ({
    id: row.id,
    entryCode: row.entry_code,
    memberId: row.member_id,
    bookingId: row.booking_id,
    bookingCode: row.booking_code ?? null,
    offerId: row.offer_id ?? null,
    offerTitle: row.offer_title ?? null,
    category: row.category,
    amountCredits: Number(row.amount_credits),
    note: row.note,
    createdAt: row.created_at,
  }));

  return {
    memberId,
    balanceCredits: Number(agg.balance_credits ?? 0),
    totalEarned: Number(agg.total_earned ?? 0),
    totalSpent: Number(agg.total_spent ?? 0),
    totalRefunded: Number(agg.total_refunded ?? 0),
    totalGranted: Number(agg.total_granted ?? 0),
    entryCount: Number(agg.entry_count ?? 0),
    entries,
  };
}

function escapeCsv(val: string | number | null): string {
  const str = val === null ? "" : String(val);
  if (str.includes(",") || str.includes('"') || str.includes("\n")) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function formatWalletCsv(wallet: WalletSummary): string {
  const header = ["Serial", "Category", "Booking", "Offer", "Note", "Date", "Credits"];
  const lines = [header.join(",")];
  for (const e of wallet.entries) {
    lines.push(
      [
        escapeCsv(e.entryCode),
        escapeCsv(e.category),
        escapeCsv(e.bookingCode),
        escapeCsv(e.offerTitle),
        escapeCsv(e.note),
        escapeCsv(e.createdAt),
        escapeCsv(e.amountCredits),
      ].join(",")
    );
  }
  return `${lines.join("\n")}\n`;
}
