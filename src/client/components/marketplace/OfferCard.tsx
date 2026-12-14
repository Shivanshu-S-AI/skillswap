import { ArrowUpRight, Clock, Star } from "lucide-react";
import { Link } from "react-router";
import type { OfferSummary } from "../../../shared/types";
import { getCategoryAsset, getMemberPortrait } from "../../assets/registry";
import { ClayTiltCard } from "../motion";
import { Badge, Monogram } from "../ui";
import { OfferAvailability } from "./OfferAvailability";

export type OfferCardVariant = "featured" | "editorial" | "ticket" | "compact";

export interface OfferCardProps {
  offer: OfferSummary;
  variant?: OfferCardVariant;
  isOwnOffer?: boolean;
  memberBalance?: number | null;
}

export function OfferCard({
  offer,
  variant = "editorial",
  isOwnOffer = false,
  memberBalance = null,
}: OfferCardProps) {
  const bookedClass = offer.isFullyBooked ? "ss-offer-card--booked" : "";
  const detailPath = `/app/offers/${offer.id}`;
  const catAsset = getCategoryAsset(offer.category);
  const mentorPortrait = getMemberPortrait(offer.mentorId);
  const shortfall =
    !isOwnOffer &&
    !offer.isFullyBooked &&
    memberBalance !== null &&
    memberBalance < offer.creditCost
      ? offer.creditCost - memberBalance
      : 0;

  if (variant === "ticket") {
    return (
      <ClayTiltCard
        className={`ss-offer-card ss-offer-card--ticket ${bookedClass}`.trim()}
        cursorMode="inspect"
        maxTilt={2}
        staggerItem
      >
        <div className="ss-offer-card__ticket-lead">
          <img
            src={catAsset.src}
            alt=""
            aria-hidden="true"
            width={44}
            height={44}
            loading="lazy"
            data-clay-depth
            className="ss-offer-card__emblem"
          />
          <div>
            <div className="ss-offer-card__serial">{offer.serialCode}</div>
            <div className="ss-offer-card__cost tabular-nums">{offer.creditCost} CR</div>
          </div>
        </div>

        <div className="ss-offer-card__ticket-info">
          <div className="ss-offer-card__tags">
            <Link to={detailPath} className="ss-offer-card__title">
              {offer.title}
            </Link>
            {isOwnOffer && <Badge tone="burgundy">Your Offer</Badge>}
            {shortfall > 0 && <Badge tone="ochre">Need +{shortfall} CR</Badge>}
          </div>
          <div className="ss-offer-card__meta-row">
            <span>{offer.mentorName}</span>
            <span>·</span>
            <span>{offer.category}</span>
            <span>·</span>
            <span>{offer.level}</span>
            <span>·</span>
            <span>{offer.durationMinutes}m</span>
          </div>
        </div>

        <div className="ss-offer-card__ticket-actions">
          <OfferAvailability
            openSlotCount={offer.openSlotCount}
            isFullyBooked={offer.isFullyBooked}
          />
          <Link
            to={detailPath}
            className="ss-btn ss-btn--secondary ss-btn--sm"
            aria-label={`Inspect ${offer.title}`}
          >
            <span>Inspect</span>
            <ArrowUpRight size={14} aria-hidden="true" />
          </Link>
        </div>
      </ClayTiltCard>
    );
  }

  return (
    <ClayTiltCard
      className={`ss-offer-card ss-offer-card--${variant} ${bookedClass}`.trim()}
      cursorMode="inspect"
      staggerItem
    >
      <div className="ss-offer-card__main">
        <div className="ss-offer-card__top">
          <div className="ss-offer-card__tags">
            <img
              src={catAsset.src}
              alt=""
              aria-hidden="true"
              width={36}
              height={36}
              loading="lazy"
              data-clay-depth
              className="ss-offer-card__emblem"
            />
            <span className="ss-offer-card__serial">{offer.serialCode}</span>
            <Badge tone="neutral">{offer.category}</Badge>
            <Badge tone="ochre">{offer.level}</Badge>
            {isOwnOffer && <Badge tone="burgundy">Your Offer</Badge>}
          </div>
          {variant === "compact" && (
            <OfferAvailability
              openSlotCount={offer.openSlotCount}
              isFullyBooked={offer.isFullyBooked}
            />
          )}
        </div>

        <Link to={detailPath} className="ss-offer-card__title">
          {offer.title}
        </Link>

        {variant !== "compact" && (
          <p className="ss-offer-card__summary">{offer.summary}</p>
        )}

        <div className="ss-offer-card__bottom">
          <div className="ss-offer-card__mentor">
            <Monogram
              code={offer.mentorAvatarCode}
              accentColor={offer.mentorAccentColor}
              imageSrc={mentorPortrait}
              size="sm"
            />
            <span>{offer.mentorName}</span>
          </div>

          <div className="ss-offer-card__meta-row">
            <span className="ss-inline-stat">
              <Clock size={12} aria-hidden="true" />
              {offer.durationMinutes}m
            </span>
            <span className="ss-inline-stat">
              <Star
                size={12}
                fill="var(--clay-warning)"
                color="var(--clay-warning)"
                aria-hidden="true"
              />
              {offer.averageRating !== null ? offer.averageRating.toFixed(1) : "—"}
              <span className="ss-muted-text">({offer.ratingCount})</span>
            </span>
          </div>
        </div>
      </div>

      {variant !== "compact" && (
        <div className="ss-offer-card__stub">
          <div className="ss-offer-card__price-stack">
            <div className="ss-offer-card__cost tabular-nums">{offer.creditCost} CR</div>
            <div className="ss-offer-card__tags">
              <OfferAvailability
                openSlotCount={offer.openSlotCount}
                isFullyBooked={offer.isFullyBooked}
              />
              {shortfall > 0 && <Badge tone="ochre">Need +{shortfall} CR</Badge>}
            </div>
          </div>

          <Link
            to={detailPath}
            className={`ss-btn ${offer.isFullyBooked ? "ss-btn--secondary" : "ss-btn--primary"} ss-btn--sm`}
          >
            <span>Inspect</span>
            <ArrowUpRight size={14} aria-hidden="true" />
          </Link>
        </div>
      )}
    </ClayTiltCard>
  );
}
