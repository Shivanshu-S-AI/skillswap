import { Link } from "react-router";
import type { SessionItem } from "../../../shared/types";
import { formatSlotRange } from "../../lib/format";

export interface SessionCalendarProps {
  sessions: SessionItem[];
}

export function SessionCalendar({ sessions }: SessionCalendarProps) {
  const today = new Date();
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(
      Date.UTC(
        today.getUTCFullYear(),
        today.getUTCMonth(),
        today.getUTCDate() + i
      )
    );
    const key = d.toISOString().slice(0, 10);
    const label = new Intl.DateTimeFormat("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      timeZone: "UTC",
    }).format(d);
    return { key, label };
  });

  const booked = sessions.filter((s) => s.status === "booked");

  return (
    <section className="ss-calendar-grid" aria-label="7-day booked session calendar">
      {days.map((day) => {
        const dayEvents = booked.filter((s) => s.startsAt.slice(0, 10) === day.key);
        return (
          <div key={day.key} className="ss-calendar-day">
            <div className="ss-calendar-day__head">{day.label}</div>
            {dayEvents.length === 0 ? (
              <span className="mono" style={{ fontSize: "0.7rem", color: "var(--color-ink-muted)" }}>
                —
              </span>
            ) : (
              dayEvents.map((ev) => (
                <Link
                  key={ev.id}
                  to={`/app/offers/${ev.offerId}`}
                  className="ss-calendar-event"
                >
                  <strong style={{ color: "var(--color-ink)" }}>{ev.offerTitle}</strong>
                  <span className="mono" style={{ color: "var(--color-burgundy)" }}>
                    {formatSlotRange(ev.startsAt, ev.endsAt)}
                  </span>
                  <span className="mono" style={{ color: "var(--color-ink-muted)" }}>
                    {ev.bookingCode}
                  </span>
                </Link>
              ))
            )}
          </div>
        );
      })}
    </section>
  );
}
