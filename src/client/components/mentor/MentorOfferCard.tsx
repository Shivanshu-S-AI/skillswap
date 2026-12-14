import { ArrowUpRight, Clock, Star } from "lucide-react";
import { Link } from "react-router";
import type { OfferSummary } from "../../../shared/types";
import { getCategoryAsset } from "../../assets/registry";
import { OfferAvailability } from "../marketplace/OfferAvailability";
import { Badge } from "../ui";

export interface MentorOfferCardProps {
  offer: OfferSummary;
}

export function MentorOfferCard({ offer }: MentorOfferCardProps) {
  const catAsset = getCategoryAsset(offer.category);
  const openRatio =
    offer.totalSlotCount > 0
      ? Math.round((offer.openSlotCount / offer.totalSlotCount) * 100)
      : 0;

  return (
    <article className="ss-panel ss-mentor-card">
      <div className="ss-mentor-card__top">
        <div className="ss-offer-card__tags">
          <img
            src={catAsset.src}
            alt=""
            aria-hidden="true"
            width={36}
            height={36}
            loading="lazy"
            className="ss-offer-card__emblem"
          />
          <span className="ss-offer-card__serial">{offer.serialCode}</span>
          <Badge tone="neutral">{offer.category}</Badge>
          <Badge tone="ochre">{offer.level}</Badge>
          <OfferAvailability
            openSlotCount={offer.openSlotCount}
            isFullyBooked={offer.isFullyBooked}
          />
        </div>
        <span className="ss-offer-card__cost tabular-nums">{offer.creditCost} CR</span>
      </div>

      <h3 className="ss-mentor-card__title">{offer.title}</h3>
      <p className="ss-offer-card__summary">{offer.summary}</p>

      {/* Inline Slot Utilization Bar (replaces the old dead-end Offer Management tab) */}
      <div className="ss-slot-meter">
        <div className="ss-slot-meter__labels mono">
          <span>OPEN SLOTS</span>
          <strong>
            {offer.openSlotCount} / {offer.totalSlotCount}
          </strong>
        </div>
        <div className="ss-slot-meter__track" aria-hidden="true">
          <div
            className="ss-slot-meter__fill"
            style={{ width: `${openRatio}%` }}
          />
        </div>
      </div>

      <div className="ss-mentor-card__footer">
        <div className="ss-offer-card__meta-row">
          <span className="ss-inline-stat">
            <Clock size={12} aria-hidden="true" />
            {offer.durationMinutes} min
          </span>
          <span className="ss-inline-stat">
            <Star
              size={12}
              fill="var(--clay-warning)"
              color="var(--clay-warning)"
              aria-hidden="true"
            />
            {offer.averageRating !== null ? offer.averageRating.toFixed(1) : "—"} (
            {offer.ratingCount})
          </span>
        </div>

        <Link to={`/app/offers/${offer.id}`} className="ss-btn ss-btn--secondary ss-btn--sm">
          <span>View Offer</span>
          <ArrowUpRight size={14} aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}
