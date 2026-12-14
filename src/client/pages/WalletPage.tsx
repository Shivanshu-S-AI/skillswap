import { useEffect, useState } from "react";
import { Download } from "lucide-react";
import type { WalletEntryCategory } from "../../shared/constants";
import type { WalletSummary } from "../../shared/types";
import { api } from "../api/client";
import { Badge, LoadingState, Tabs } from "../components/ui";
import { TransactionLedger } from "../components/wallet/TransactionLedger";
import { WalletBalance } from "../components/wallet/WalletBalance";
import { useMember } from "../hooks/useMember";

type WalletFilter = WalletEntryCategory | "all";

const CATEGORY_TABS: ReadonlyArray<{ id: WalletFilter; label: string }> = [
  { id: "all", label: "All Entries" },
  { id: "initial_grant", label: "Initial Grant" },
  { id: "teaching_credit", label: "Teaching Credit" },
  { id: "booking_debit", label: "Booking Debit" },
  { id: "booking_refund", label: "Booking Refund" },
];

export function WalletPage() {
  const { activeMember, workspaceVersion } = useMember();
  const [category, setCategory] = useState<WalletFilter>("all");
  const [wallet, setWallet] = useState<WalletSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!activeMember) return;
    const controller = new AbortController();
    setLoading(true);
    setError(null);

    api
      .getWallet(category, controller.signal)
      .then((data) => setWallet(data))
      .catch((err) => {
        if ((err as Error).name === "AbortError") return;
        setError(err instanceof Error ? err.message : "Failed to load wallet");
      })
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, [activeMember, category, workspaceVersion]);

  return (
    <div>
      <header className="ss-page-head">
        <h1 className="ss-page-head__title">Wallet</h1>
        <div className="ss-page-head__meta">
          {activeMember && <Badge tone="neutral">{activeMember.name}</Badge>}
          <a
            href="/api/wallet/export.csv"
            download
            className="ss-btn ss-btn--secondary ss-btn--sm"
          >
            <Download size={13} aria-hidden="true" />
            <span>Export CSV</span>
          </a>
        </div>
      </header>

      {loading && !wallet ? (
        <LoadingState rows={4} label="Loading wallet ledger" />
      ) : error ? (
        <div className="ss-panel" role="alert">
          {error}
        </div>
      ) : wallet && activeMember ? (
        <>
          <WalletBalance wallet={wallet} memberName={activeMember.name} />

          <div style={{ marginBottom: "var(--space-5)" }}>
            <Tabs
              items={CATEGORY_TABS}
              activeId={category}
              onChange={setCategory}
              ariaLabel="Filter ledger by category"
            />
          </div>

          <TransactionLedger entries={wallet.entries} />
        </>
      ) : null}
    </div>
  );
}
