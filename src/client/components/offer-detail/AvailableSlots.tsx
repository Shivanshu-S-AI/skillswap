import { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowUpRight,
  Calendar,
  CheckCircle2,
  Clock,
  Coins,
  Lock,
  ShieldAlert,
  Stamp,
  Ticket,
} from "lucide-react";
import { Link } from "react-router";
import type { BookingResult, SlotItem } from "../../../shared/types";
import { api } from "../../api/client";
import { formatSlotDay, formatSlotRange } from "../../lib/format";
import { animateStampConfirmation } from "../../motion/gsap";
import { Badge, Button } from "../ui";

export interface AvailableSlotsProps {
  offerId: string;
  slots: SlotItem[];
  creditCost: number;
  memberBalance: number;
  isOwnOffer: boolean;
  isFullyBooked: boolean;
  onBooked: (result: BookingResult) => Promise<void> | void;
}

export function AvailableSlots({
  offerId,
  slots,
  creditCost,
  memberBalance,
  isOwnOffer,
  isFullyBooked,
  onBooked,
}: AvailableSlotsProps) {
  const [selectedSlotId, setSelectedSlotId] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState<BookingResult | null>(null);
  const stampRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Clear selection if slot is no longer open
    if (selectedSlotId) {
      const stillOpen = slots.some(
        (s) => s.id === selectedSlotId && s.status === "open" && !s.isPast
      );
      if (!stillOpen) {
        setSelectedSlotId(null);
      }
    }
  }, [slots, selectedSlotId]);

  useEffect(() => {
    if (confirmed && stampRef.current) {
      animateStampConfirmation(stampRef.current);
    }
  }, [confirmed]);

  const insufficientCredits = memberBalance < creditCost;
  const canBookAny = !isOwnOffer && !isFullyBooked;

  const handleConfirmBooking = async () => {
    if (!selectedSlotId) return;
    setSubmitting(true);
    setErrorMsg(null);
    try {
      const result = await api.createBooking({
        offerId,
        slotId: selectedSlotId,
        note: note.trim() || undefined,
      });
      setConfirmed(result);
      setSelectedSlotId(null);
      setNote("");
      await onBooked(result);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Booking failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <aside className="ss-panel ss-panel--ledger" aria-label="Book a time slot">
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "var(--space-2)",
          paddingBottom: "var(--space-3)",
          borderBottom: "1px solid var(--rule-mid)",
          marginBottom: "var(--space-4)",
        }}
      >
        <h2 style={{ fontSize: "var(--text-xl)" }}>Schedule</h2>
        <Badge tone="burgundy">{creditCost} CR</Badge>
      </div>

      {confirmed && (
        <div
          className="ss-confirm-ticket"
          style={{ marginBottom: "var(--space-4)" }}
          role="status"
          aria-live="polite"
        >
          <div className="ss-confirm-ticket__head">
            <span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
              <Ticket size={13} aria-hidden="true" />
              <span>BOOKING CONFIRMED</span>
            </span>
            <span>{confirmed.booking.bookingCode}</span>
          </div>
          <div className="ss-confirm-ticket__body">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "var(--space-2)" }}>
              <div>
                <div style={{ fontWeight: 600, fontSize: "var(--text-sm)" }}>
                  {formatSlotDay(confirmed.booking.startsAt)}
                </div>
                <div className="mono" style={{ fontSize: "var(--text-xs)", color: "var(--color-ink-muted)" }}>
                  {formatSlotRange(confirmed.booking.startsAt, confirmed.booking.endsAt)}
                </div>
              </div>
              <div ref={stampRef} className="ss-ticket__stamp">
                <Stamp size={12} aria-hidden="true" />
                <span>-{confirmed.booking.creditCost} CR</span>
              </div>
            </div>

            <div
              className="mono"
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontSize: "var(--text-xs)",
                paddingTop: "var(--space-2)",
                borderTop: "1px dashed var(--rule-mid)",
              }}
            >
              <span>NEW BALANCE</span>
              <strong>{confirmed.walletBalance} CR</strong>
            </div>

            <Link to="/app/sessions" className="ss-btn ss-btn--primary ss-btn--sm">
              <span>View My Sessions</span>
              <ArrowUpRight size={14} aria-hidden="true" />
            </Link>
          </div>
        </div>
      )}

      {isOwnOffer && (
        <div className="ss-alert ss-alert--info" style={{ marginBottom: "var(--space-4)" }}>
          <ShieldAlert size={15} aria-hidden="true" style={{ flexShrink: 0 }} />
          <span>Own offer. Self-booking disabled.</span>
        </div>
      )}

      {!isOwnOffer && isFullyBooked && (
        <div className="ss-alert ss-alert--error" style={{ marginBottom: "var(--space-4)" }}>
          <Lock size={15} aria-hidden="true" style={{ flexShrink: 0 }} />
          <span>Fully Booked. No open future slots.</span>
        </div>
      )}

      {!isOwnOffer && !isFullyBooked && insufficientCredits && (
        <div className="ss-alert ss-alert--error" style={{ marginBottom: "var(--space-4)" }}>
          <Coins size={15} aria-hidden="true" style={{ flexShrink: 0 }} />
          <span>
            Need {creditCost} CR. Current balance: {memberBalance} CR.
          </span>
        </div>
      )}

      {errorMsg && (
        <div
          className="ss-alert ss-alert--error"
          style={{ marginBottom: "var(--space-4)" }}
          role="alert"
        >
          <AlertCircle size={15} aria-hidden="true" style={{ flexShrink: 0 }} />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="ss-slot-list" role="radiogroup" aria-label="Available time slots">
        {slots.map((slot) => {
          const selectable = canBookAny && slot.status === "open" && !slot.isPast;
          const isSelected = selectedSlotId === slot.id;
          const statusLabel = slot.isPast
            ? "Past"
            : slot.status === "open"
              ? "Open"
              : "Booked";

          return (
            <button
              key={slot.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              disabled={!selectable || submitting}
              className={`ss-slot-btn ${isSelected ? "ss-slot-btn--selected" : ""}`.trim()}
              onClick={() => {
                setSelectedSlotId(isSelected ? null : slot.id);
                setErrorMsg(null);
              }}
            >
              <div>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "6px",
                    fontSize: "var(--text-sm)",
                    fontWeight: 600,
                  }}
                >
                  <Calendar size={13} aria-hidden="true" />
                  <span>{formatSlotDay(slot.startsAt)}</span>
                </div>
                <div
                  className="mono"
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "5px",
                    fontSize: "var(--text-xs)",
                    color: "var(--color-ink-muted)",
                    marginTop: "2px",
                  }}
                >
                  <Clock size={11} aria-hidden="true" />
                  <span>{formatSlotRange(slot.startsAt, slot.endsAt)}</span>
                </div>
              </div>

              <Badge
                tone={
                  isSelected
                    ? "vermilion"
                    : selectable
                      ? "forest"
                      : "neutral"
                }
              >
                {isSelected && <CheckCircle2 size={11} aria-hidden="true" />}
                <span>{isSelected ? "Selected" : statusLabel}</span>
              </Badge>
            </button>
          );
        })}
      </div>

      {canBookAny && (
        <div
          style={{
            marginTop: "var(--space-5)",
            paddingTop: "var(--space-4)",
            borderTop: "1px dashed var(--rule-mid)",
            display: "flex",
            flexDirection: "column",
            gap: "var(--space-3)",
          }}
        >
          <div className="ss-field">
            <label htmlFor="booking-note" className="ss-field__label">
              Note (Optional)
            </label>
            <input
              id="booking-note"
              type="text"
              maxLength={240}
              className="ss-input"
              placeholder="Topic or question for mentor"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              disabled={submitting}
            />
          </div>

          <div
            className="mono"
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontSize: "var(--text-xs)",
              color: "var(--color-ink-secondary)",
            }}
          >
            <span>BALANCE / COST</span>
            <strong>
              {memberBalance} CR / -{creditCost} CR
            </strong>
          </div>

          <Button
            variant="accent"
            size="lg"
            style={{ width: "100%" }}
            disabled={!selectedSlotId || submitting}
            onClick={() => void handleConfirmBooking()}
          >
            <span>
              {submitting
                ? "Confirming…"
                : selectedSlotId
                  ? `Book Session (${creditCost} CR)`
                  : "Select a Slot"}
            </span>
          </Button>
        </div>
      )}
    </aside>
  );
}
