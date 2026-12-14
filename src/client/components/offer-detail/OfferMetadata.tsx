import { Star } from "lucide-react";
import type { OfferDetail } from "../../../shared/types";

export interface OfferMetadataProps {
  offer: OfferDetail;
}

export function OfferMetadata({ offer }: OfferMetadataProps) {
  return (
    <section className="ss-meta-strip" aria-label="Offer terms">
      <div className="ss-meta-strip__cell">
        <div className="ss-ticket__field-k">Cost</div>
        <div
          className="mono tabular-nums"
          style={{ fontSize: "var(--text-xl)", fontWeight: 600, color: "var(--color-burgundy)", marginTop: "4px" }}
        >
          {offer.creditCost} CR
        </div>
      </div>

      <div className="ss-meta-strip__cell">
        <div className="ss-ticket__field-k">Duration</div>
        <div
          className="mono tabular-nums"
          style={{ fontSize: "var(--text-xl)", fontWeight: 600, marginTop: "4px" }}
        >
          {offer.durationMinutes} min
        </div>
      </div>

      <div className="ss-meta-strip__cell">
        <div className="ss-ticket__field-k">Rating</div>
        <div
          className="mono tabular-nums"
          style={{
            fontSize: "var(--text-xl)",
            fontWeight: 600,
            marginTop: "4px",
            display: "inline-flex",
            alignItems: "center",
            gap: "6px",
          }}
        >
          <Star size={16} fill="var(--color-ochre)" color="var(--color-ochre)" aria-hidden="true" />
          <span>{offer.averageRating !== null ? offer.averageRating.toFixed(1) : "—"}</span>
        </div>
      </div>

      <div className="ss-meta-strip__cell">
        <div className="ss-ticket__field-k">Reviews</div>
        <div
          className="mono tabular-nums"
          style={{ fontSize: "var(--text-xl)", fontWeight: 600, marginTop: "4px" }}
        >
          {offer.ratingCount}
        </div>
      </div>
    </section>
  );
}
