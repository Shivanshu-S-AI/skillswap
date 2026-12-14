import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, Star } from "lucide-react";
import { Link, useParams } from "react-router";
import type { BookingResult, OfferDetail } from "../../shared/types";
import { api } from "../api/client";
import { getMemberPortrait } from "../assets/registry";
import { AvailableSlots } from "../components/offer-detail/AvailableSlots";
import { MentorIdentity } from "../components/offer-detail/MentorIdentity";
import { OfferHeader } from "../components/offer-detail/OfferHeader";
import { OfferMetadata } from "../components/offer-detail/OfferMetadata";
import { EmptyState, LoadingState, Monogram } from "../components/ui";
import { useMember } from "../hooks/useMember";
import { useToast } from "../hooks/useToast";
import { formatShortDate } from "../lib/format";
import { runStaggerCards, useGsapScope } from "../motion/gsap";

export function OfferDetailPage() {
  const { offerId } = useParams<{ offerId: string }>();
  const { activeMember, workspaceVersion, refreshWorkspace } = useMember();
  const { pushToast } = useToast();
  const [offer, setOffer] = useState<OfferDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const pageRef = useRef<HTMLDivElement>(null);

  const loadOffer = useCallback(
    async (signal?: AbortSignal) => {
      if (!offerId) return;
      setError(null);
      try {
        const data = await api.getOffer(offerId, signal);
        setOffer(data);
      } catch (err) {
        if ((err as Error).name === "AbortError") return;
        setError(err instanceof Error ? err.message : "Offer not found");
      } finally {
        setLoading(false);
      }
    },
    [offerId]
  );

  useEffect(() => {
    setLoading(true);
    const controller = new AbortController();
    void loadOffer(controller.signal);
    return () => controller.abort();
  }, [loadOffer, workspaceVersion]);

  useGsapScope(
    pageRef,
    () => {
      if (pageRef.current && offer) {
        runStaggerCards(pageRef.current, "[data-detail-reveal]");
      }
    },
    [offer?.id]
  );

  const handleBooked = async (result: BookingResult) => {
    pushToast(
      `Booked ${result.booking.bookingCode} (-${result.booking.creditCost} CR)`,
      "success"
    );
    await Promise.all([loadOffer(), refreshWorkspace()]);
  };

  if (loading) {
    return <LoadingState rows={5} label="Loading offer details" />;
  }

  if (error || !offer) {
    return (
      <EmptyState
        icon={<ArrowLeft size={20} />}
        title="Offer Unavailable"
        note={error ?? "Record not found."}
        action={
          <Link to="/app/marketplace" className="ss-btn ss-btn--primary ss-btn--sm">
            Back to Explore
          </Link>
        }
      />
    );
  }

  const isOwnOffer = activeMember?.id === offer.mentorId;

  return (
    <div ref={pageRef}>
      <div data-detail-reveal>
        <OfferHeader offer={offer} isOwnOffer={isOwnOffer} />
      </div>

      {/* Responsive detail grid: Booking Dock stays sticky on right on desktop,
          and moves immediately below OfferMetadata (above reviews) on mobile! */}
      <div className="ss-detail-grid ss-detail-grid--mobile-book-first">
        <div className="ss-detail-meta" data-detail-reveal>
          <OfferMetadata offer={offer} />
        </div>

        <div className="ss-detail-booking" data-detail-reveal>
          <AvailableSlots
            offerId={offer.id}
            slots={offer.slots}
            creditCost={offer.creditCost}
            memberBalance={activeMember?.creditBalance ?? 0}
            isOwnOffer={isOwnOffer}
            isFullyBooked={offer.isFullyBooked}
            onBooked={handleBooked}
          />
        </div>

        <div className="ss-detail-secondary">
          <div data-detail-reveal>
            <MentorIdentity offer={offer} />
          </div>

          <section className="ss-panel" aria-label="Peer reviews" data-detail-reveal>
            <div className="ss-section-bar">
              <h2 className="ss-section-bar__title">Peer Reviews</h2>
              <span className="ss-section-bar__meta mono">
                {offer.ratings.length} RECORDED
              </span>
            </div>

            {offer.ratings.length === 0 ? (
              <p className="ss-muted-note">No peer reviews yet.</p>
            ) : (
              <div className="ss-review-list">
                {offer.ratings.map((rating) => (
                  <article key={rating.id} className="ss-review-row">
                    <div className="ss-review-row__head">
                      <div className="ss-offer-card__mentor">
                        <Monogram
                          code={rating.raterAvatarCode}
                          accentColor={rating.raterAccentColor}
                          imageSrc={getMemberPortrait(rating.raterId)}
                          size="sm"
                        />
                        <span className="ss-review-row__author">{rating.raterName}</span>
                      </div>

                      <div className="ss-review-row__meta mono">
                        <span className="ss-inline-stat ss-review-row__score">
                          <Star
                            size={12}
                            fill="var(--clay-warning)"
                            color="var(--clay-warning)"
                            aria-hidden="true"
                          />
                          {rating.score}.0
                        </span>
                        <span className="ss-muted-text">
                          {formatShortDate(rating.createdAt)}
                        </span>
                      </div>
                    </div>

                    <p className="ss-review-row__comment">{rating.comment}</p>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
