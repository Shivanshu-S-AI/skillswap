import { Star } from "lucide-react";
import type { MentorDeskOverview } from "../../../shared/types";

export interface MentorOverviewProps {
  stats: MentorDeskOverview["stats"];
}

export function MentorOverview({ stats }: MentorOverviewProps) {
  return (
    <section className="ss-stat-strip" aria-label="Mentor statistics">
      <div className="ss-stat-box">
        <div className="ss-ticket__field-k">Active Offers</div>
        <div className="mono tabular-nums" style={{ fontSize: "var(--text-2xl)", fontWeight: 600, marginTop: "4px" }}>
          {stats.activeOffers}
        </div>
      </div>

      <div className="ss-stat-box">
        <div className="ss-ticket__field-k">Open Slots</div>
        <div
          className="mono tabular-nums"
          style={{ fontSize: "var(--text-2xl)", fontWeight: 600, color: "var(--color-forest)", marginTop: "4px" }}
        >
          {stats.openSlots}
        </div>
      </div>

      <div className="ss-stat-box">
        <div className="ss-ticket__field-k">Incoming</div>
        <div className="mono tabular-nums" style={{ fontSize: "var(--text-2xl)", fontWeight: 600, marginTop: "4px" }}>
          {stats.incomingCount}
        </div>
      </div>

      <div className="ss-stat-box">
        <div className="ss-ticket__field-k">Avg Rating</div>
        <div
          className="mono tabular-nums"
          style={{
            fontSize: "var(--text-2xl)",
            fontWeight: 600,
            marginTop: "4px",
            display: "inline-flex",
            alignItems: "center",
            gap: "6px",
          }}
        >
          <Star size={17} fill="var(--color-ochre)" color="var(--color-ochre)" aria-hidden="true" />
          <span>{stats.averageRating !== null ? stats.averageRating.toFixed(1) : "—"}</span>
        </div>
      </div>
    </section>
  );
}
