import { Link } from "react-router";
import type { WalletEntryItem } from "../../../shared/types";
import { formatShortDate, formatWalletCategoryLabel } from "../../lib/format";
import { Badge, type BadgeTone } from "../ui";

export interface TransactionRowProps {
  entry: WalletEntryItem;
}

function getCategoryTone(category: WalletEntryItem["category"]): BadgeTone {
  switch (category) {
    case "initial_grant":
    case "teaching_credit":
      return "forest";
    case "booking_debit":
      return "vermilion";
    case "booking_refund":
      return "ochre";
    default:
      return "neutral";
  }
}

export function TransactionRow({ entry }: TransactionRowProps) {
  const positive = entry.amountCredits > 0;
  const zero = entry.amountCredits === 0;
  return (
    <tr>
      <td className="mono" style={{ fontWeight: 600 }}>
        {entry.entryCode}
      </td>
      <td>
        <Badge tone={getCategoryTone(entry.category)}>
          {formatWalletCategoryLabel(entry.category)}
        </Badge>
      </td>
      <td>
        <div>{entry.note}</div>
        {entry.bookingCode && (
          <div className="mono" style={{ fontSize: "0.72rem", color: "var(--color-ink-muted)", marginTop: "2px" }}>
            <Link
              to={entry.offerId ? `/app/offers/${entry.offerId}` : "/app/sessions"}
              style={{ textDecoration: "underline" }}
            >
              {entry.bookingCode}
            </Link>
            {entry.offerTitle ? ` · ${entry.offerTitle}` : ""}
          </div>
        )}
      </td>
      <td className="mono" style={{ color: "var(--color-ink-muted)", fontSize: "var(--text-xs)" }}>
        {formatShortDate(entry.createdAt)}
      </td>
      <td
        className="mono tabular-nums"
        style={{
          textAlign: "right",
          fontWeight: 600,
          color: zero
            ? "var(--color-ink-muted)"
            : positive
              ? "var(--color-forest)"
              : "var(--color-vermilion-strong)",
        }}
      >
        {positive ? `+${entry.amountCredits}` : entry.amountCredits} CR
      </td>
    </tr>
  );
}
