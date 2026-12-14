import { useEffect, useRef } from "react";
import type { WalletSummary } from "../../../shared/types";
import { animateNumericCount } from "../../motion/gsap";

export interface WalletBalanceProps {
  wallet: WalletSummary;
  memberName: string;
}

export function WalletBalance({ wallet, memberName }: WalletBalanceProps) {
  const figureRef = useRef<HTMLDivElement>(null);
  const prevRef = useRef<{ memberId: string; balance: number } | null>(null);

  useEffect(() => {
    if (!figureRef.current) return;
    const prev = prevRef.current;
    const startVal =
      prev && prev.memberId === wallet.memberId ? prev.balance : 0;
    animateNumericCount(figureRef.current, wallet.balanceCredits, " CR", startVal);
    prevRef.current = {
      memberId: wallet.memberId,
      balance: wallet.balanceCredits,
    };
  }, [wallet.balanceCredits, wallet.memberId]);

  return (
    <section className="ss-wallet-hero" aria-label="Credit balance vault">
      <div className="ss-wallet-hero__main">
        <div className="ss-wallet-hero__kicker mono">
          CREDIT VAULT · {memberName}
        </div>
        <div
          ref={figureRef}
          className="ss-wallet-balance__figure tabular-nums"
          aria-live="polite"
        >
          {wallet.balanceCredits} CR
        </div>
        <div className="ss-wallet-hero__sub mono">
          Ledger sum across {wallet.entryCount}{" "}
          {wallet.entryCount === 1 ? "entry" : "entries"}
        </div>
      </div>

      {/* All 4 backend ledger aggregates so Granted + Earned + Refunded - Spent === Balance */}
      <div className="ss-wallet-stats ss-wallet-stats--quad">
        <div className="ss-wallet-stat">
          <div className="ss-ticket__field-k">Granted</div>
          <div className="ss-wallet-stat__val ss-wallet-stat__val--pos mono tabular-nums">
            +{wallet.totalGranted}
          </div>
        </div>
        <div className="ss-wallet-stat">
          <div className="ss-ticket__field-k">Earned</div>
          <div
            className={`ss-wallet-stat__val mono tabular-nums ${wallet.totalEarned > 0 ? "ss-wallet-stat__val--pos" : ""}`.trim()}
          >
            {wallet.totalEarned > 0 ? `+${wallet.totalEarned}` : "0"}
          </div>
        </div>
        <div className="ss-wallet-stat">
          <div className="ss-ticket__field-k">Refunded</div>
          <div
            className={`ss-wallet-stat__val mono tabular-nums ${wallet.totalRefunded > 0 ? "ss-wallet-stat__val--warn" : ""}`.trim()}
          >
            {wallet.totalRefunded > 0 ? `+${wallet.totalRefunded}` : "0"}
          </div>
        </div>
        <div className="ss-wallet-stat">
          <div className="ss-ticket__field-k">Spent</div>
          <div
            className={`ss-wallet-stat__val mono tabular-nums ${wallet.totalSpent > 0 ? "ss-wallet-stat__val--neg" : ""}`.trim()}
          >
            {wallet.totalSpent > 0 ? `-${wallet.totalSpent}` : "0"}
          </div>
        </div>
      </div>
    </section>
  );
}
