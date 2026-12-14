import { ArrowLeft } from "lucide-react";
import { Link } from "react-router";
import type { OfferDetail } from "../../../shared/types";
import { getCategoryAsset } from "../../assets/registry";
import { OfferAvailability } from "../marketplace/OfferAvailability";
import { Badge } from "../ui";

export interface OfferHeaderProps {
  offer: OfferDetail;
  isOwnOffer: boolean;
}

export function OfferHeader({ offer, isOwnOffer }: OfferHeaderProps) {
  const catAsset = getCategoryAsset(offer.category);

  return (
    <header className="ss-offer-header">
      <div className="ss-offer-header__back">
        <Link to="/app/marketplace" className="ss-btn ss-btn--ghost ss-btn--sm">
          <ArrowLeft size={14} aria-hidden="true" />
          <span>Explore Studios</span>
        </Link>
      </div>

      <div className="ss-offer-header__layout">
        <div className="ss-offer-header__studio">
          <img
            src={catAsset.src}
            alt={catAsset.alt}
            width={112}
            height={112}
            className="ss-offer-header__studio-img"
          />
        </div>

        <div className="ss-offer-header__content">
          <div className="ss-offer-card__tags">
            <span className="ss-offer-card__serial">{offer.serialCode}</span>
            <Badge tone="neutral">{offer.category}</Badge>
            <Badge tone="ochre">{offer.level}</Badge>
            <OfferAvailability
              openSlotCount={offer.openSlotCount}
              isFullyBooked={offer.isFullyBooked}
            />
            {isOwnOffer && <Badge tone="burgundy">Your Offer</Badge>}
          </div>

          <h1 className="ss-offer-header__title">{offer.title}</h1>
          <p className="ss-offer-header__summary">{offer.summary}</p>
        </div>
      </div>
    </header>
  );
}
