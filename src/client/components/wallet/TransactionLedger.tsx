import { ReceiptText } from "lucide-react";
import type { WalletEntryItem } from "../../../shared/types";
import { EmptyState } from "../ui";
import { TransactionRow } from "./TransactionRow";

export interface TransactionLedgerProps {
  entries: WalletEntryItem[];
}

export function TransactionLedger({ entries }: TransactionLedgerProps) {
  if (entries.length === 0) {
    return (
      <EmptyState
        icon={<ReceiptText size={20} />}
        title="No Matching Entries"
        note="No ledger transactions match the selected category."
      />
    );
  }

  return (
    <div className="ss-ledger-table-wrap">
      <table className="ss-ledger-table">
        <thead>
          <tr>
            <th scope="col">Serial</th>
            <th scope="col">Category</th>
            <th scope="col">Record</th>
            <th scope="col">Date</th>
            <th scope="col" style={{ textAlign: "right" }}>
              Credits
            </th>
          </tr>
        </thead>
        <tbody>
          {entries.map((entry) => (
            <TransactionRow key={entry.id} entry={entry} />
          ))}
        </tbody>
      </table>
    </div>
  );
}
