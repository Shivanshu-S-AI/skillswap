import { useRef } from "react";
import type { OfferSummary } from "../../../shared/types";
import { runStaggerCards, useGsapScope } from "../../motion/gsap";
import { OfferCard } from "./OfferCard";

export interface OfferGridProps {
  offers: OfferSummary[];
  activeMemberId: string | null;
  memberBalance?: number | null;
  layoutMode?: "editorial" | "ledger";
}

function getEditorialSpanClass(index: number): string {
  const cycle = index % 4;
  if (cycle === 0) return "ss-editorial-grid__wide";
  if (cycle === 1) return "ss-editorial-grid__narrow";
  if (cycle === 2) return "ss-editorial-grid__narrow";
  return "ss-editorial-grid__wide";
}

export function OfferGrid({
  offers,
  activeMemberId,
  memberBalance = null,
  layoutMode = "editorial",
}: OfferGridProps) {
  const gridRef = useRef<HTMLDivElement>(null);
  const signature = offers.map((o) => o.id).join(",");

  useGsapScope(
    gridRef,
    () => {
      if (gridRef.current) {
        runStaggerCards(gridRef.current);
      }
    },
    [signature, layoutMode]
  );

  if (layoutMode === "ledger") {
    return (
      <div ref={gridRef} className="ss-ledger-stack">
        {offers.map((offer) => (
          <OfferCard
            key={offer.id}
            offer={offer}
            variant="ticket"
            isOwnOffer={offer.mentorId === activeMemberId}
            memberBalance={memberBalance}
          />
        ))}
      </div>
    );
  }

  const [lead, ...rest] = offers;

  return (
    <div ref={gridRef} className="ss-editorial-grid">
      {lead && (
        <div className="ss-editorial-grid__lead">
          <OfferCard
            offer={lead}
            variant="featured"
            isOwnOffer={lead.mentorId === activeMemberId}
            memberBalance={memberBalance}
          />
        </div>
      )}

      {rest.map((offer, idx) => {
        const isTrailingOdd = rest.length % 2 === 1 && idx === rest.length - 1;
        return (
          <div
            key={offer.id}
            className={
              isTrailingOdd ? "ss-editorial-grid__lead" : getEditorialSpanClass(idx)
            }
          >
            <OfferCard
              offer={offer}
              variant={isTrailingOdd ? "ticket" : "editorial"}
              isOwnOffer={offer.mentorId === activeMemberId}
              memberBalance={memberBalance}
            />
          </div>
        );
      })}
    </div>
  );
}
