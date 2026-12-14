import { useState } from "react";
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  Star,
  XCircle,
} from "lucide-react";
import { Link } from "react-router";
import type { SessionItem } from "../../../shared/types";
import { formatSlotDay, formatSlotRange } from "../../lib/format";
import { Badge, Button, Dialog } from "../ui";
import { SessionStatus } from "./SessionStatus";

export interface SessionCardProps {
  session: SessionItem;
  perspective: "learner" | "mentor";
  onCancel?: (bookingId: string) => Promise<void>;
  onComplete?: (bookingId: string) => Promise<void>;
  onRate?: (bookingId: string, score: number, comment: string) => Promise<void>;
}

export function SessionCard({
  session,
  perspective,
  onCancel,
  onComplete,
  onRate,
}: SessionCardProps) {
  const [cancelOpen, setCancelOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [selectedScore, setSelectedScore] = useState<number | null>(null);
  const [ratingComment, setRatingComment] = useState("");

  const counterpart =
    perspective === "learner"
      ? `Mentor: ${session.mentorName}`
      : `Learner: ${session.learnerName}`;

  const handleConfirmCancel = async () => {
    if (!onCancel) return;
    setBusy(true);
    setActionError(null);
    try {
      await onCancel(session.id);
      setCancelOpen(false);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Cancellation failed");
    } finally {
      setBusy(false);
    }
  };

  const handleComplete = async () => {
    if (!onComplete) return;
    setBusy(true);
    setActionError(null);
    try {
      await onComplete(session.id);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Completion failed");
    } finally {
      setBusy(false);
    }
  };

  const handleRateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onRate || selectedScore === null) return;
    setBusy(true);
    setActionError(null);
    try {
      await onRate(session.id, selectedScore, ratingComment.trim());
      setSelectedScore(null);
      setRatingComment("");
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Rating failed");
    } finally {
      setBusy(false);
    }
  };

  const isFullRefund = session.estimatedRefund === session.creditCost;

  return (
    <article className="ss-panel ss-session-card" data-stagger-item>
      <div className="ss-session-card__top">
        <div className="ss-offer-card__tags">
          <span className="ss-offer-card__serial">{session.bookingCode}</span>
          <Badge tone="neutral">{session.category}</Badge>
          <SessionStatus status={session.status} />
          {session.hasRating && session.ratingScore !== null && (
            <Badge tone="ochre">
              <Star
                size={11}
                fill="var(--clay-warning)"
                color="var(--clay-warning)"
                aria-hidden="true"
              />
              <span>{session.ratingScore}.0 Rated</span>
            </Badge>
          )}
        </div>
        <span className="ss-offer-card__cost tabular-nums">{session.creditCost} CR</span>
      </div>

      <Link to={`/app/offers/${session.offerId}`} className="ss-session-card__title">
        {session.offerTitle}
      </Link>

      <div className="ss-offer-card__meta-row">
        <span>{counterpart}</span>
        <span>·</span>
        <span className="ss-inline-stat">
          <Calendar size={12} aria-hidden="true" />
          {formatSlotDay(session.startsAt)}
        </span>
        <span className="ss-inline-stat">
          <Clock size={12} aria-hidden="true" />
          {formatSlotRange(session.startsAt, session.endsAt)} ({session.durationMinutes}m)
        </span>
      </div>

      {session.note && (
        <div className="ss-session-card__note">Note: {session.note}</div>
      )}

      {actionError && (
        <div className="ss-alert ss-alert--error" role="alert">
          <AlertCircle size={14} aria-hidden="true" className="ss-shrink-0" />
          <span>{actionError}</span>
        </div>
      )}

      {/* Learner Cancel Footer */}
      {perspective === "learner" && session.canCancel && (
        <div className="ss-session-card__footer">
          <span className="ss-session-card__hint mono">
            Cancel refund: {session.estimatedRefund ?? 0} CR (
            {isFullRefund ? "100%" : "50%"})
          </span>
          <Button
            variant="secondary"
            size="sm"
            disabled={busy}
            onClick={() => setCancelOpen(true)}
          >
            <XCircle size={14} aria-hidden="true" />
            <span>Cancel Booking</span>
          </Button>
        </div>
      )}

      {/* Learner Inline Quick-Rate Bar (Completed unrated sessions) */}
      {perspective === "learner" && session.canRate && (
        <form
          className="ss-quick-rate"
          onSubmit={(e) => void handleRateSubmit(e)}
        >
          <div className="ss-quick-rate__row">
            <span className="ss-field__label">Rate session</span>
            <div className="ss-star-picker" role="radiogroup" aria-label="Session rating">
              {[1, 2, 3, 4, 5].map((n) => {
                const active = selectedScore !== null && n <= selectedScore;
                return (
                  <button
                    key={n}
                    type="button"
                    role="radio"
                    aria-checked={selectedScore === n}
                    aria-label={`${n} out of 5 stars`}
                    className={`ss-star-btn ${active ? "ss-star-btn--active" : ""}`.trim()}
                    onClick={() => setSelectedScore(n)}
                  >
                    <Star
                      size={16}
                      fill={active ? "currentColor" : "none"}
                      aria-hidden="true"
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {selectedScore !== null && (
            <div className="ss-quick-rate__submit-row">
              <input
                type="text"
                className="ss-input"
                maxLength={300}
                placeholder="Short review (optional)"
                value={ratingComment}
                onChange={(e) => setRatingComment(e.target.value)}
                disabled={busy}
              />
              <Button variant="primary" size="sm" type="submit" disabled={busy}>
                {busy ? "Saving…" : `Submit ${selectedScore}.0`}
              </Button>
            </div>
          )}
        </form>
      )}

      {/* Mentor Complete Footer */}
      {perspective === "mentor" && session.status === "booked" && (
        <div className="ss-session-card__footer">
          <span className="ss-session-card__hint mono">
            {session.canComplete
              ? `Earns +${session.creditCost} CR`
              : "Available after start time"}
          </span>
          <Button
            variant={session.canComplete ? "primary" : "secondary"}
            size="sm"
            disabled={!session.canComplete || busy}
            onClick={() => void handleComplete()}
          >
            <CheckCircle2 size={14} aria-hidden="true" />
            <span>
              {busy
                ? "Completing…"
                : session.canComplete
                  ? `Mark Completed (+${session.creditCost} CR)`
                  : "Pending Start"}
            </span>
          </Button>
        </div>
      )}

      {/* Cancel Confirmation Dialog */}
      <Dialog
        open={cancelOpen}
        title="Cancel Booking"
        onClose={() => !busy && setCancelOpen(false)}
      >
        <div className="ss-dialog-stack">
          <div>
            <div className="ss-offer-card__serial">{session.bookingCode}</div>
            <div className="ss-session-card__title">{session.offerTitle}</div>
          </div>

          <div className="ss-refund-box">
            <div className="ss-refund-box__row mono">
              <span>BOOKING COST</span>
              <strong>{session.creditCost} CR</strong>
            </div>
            <div className="ss-refund-box__row mono">
              <span>POLICY</span>
              <strong>{isFullRefund ? "≥ 2h before · 100%" : "< 2h before · 50%"}</strong>
            </div>
            <div className="ss-refund-box__row ss-refund-box__row--total mono">
              <span>REFUND</span>
              <strong>+{session.estimatedRefund ?? 0} CR</strong>
            </div>
          </div>

          <div className="ss-dialog-actions">
            <Button
              variant="secondary"
              size="sm"
              disabled={busy}
              onClick={() => setCancelOpen(false)}
            >
              Keep Booking
            </Button>
            <Button
              variant="primary"
              size="sm"
              disabled={busy}
              onClick={() => void handleConfirmCancel()}
            >
              {busy ? "Cancelling…" : "Confirm Cancel"}
            </Button>
          </div>
        </div>
      </Dialog>
    </article>
  );
}
