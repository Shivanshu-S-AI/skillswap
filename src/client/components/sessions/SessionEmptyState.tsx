import { ArrowUpRight, CalendarClock } from "lucide-react";
import { Link } from "react-router";
import type { SessionStatusType } from "../../../shared/constants";
import { EMPTY_STUDIO_ASSET } from "../../assets/registry";
import { EmptyState } from "../ui";

export interface SessionEmptyStateProps {
  status: SessionStatusType | "all";
}

const LABELS: Record<SessionStatusType | "all", string> = {
  all: "No Sessions",
  booked: "No Booked Sessions",
  completed: "No Completed Sessions",
  cancelled: "No Cancelled Sessions",
};

export function SessionEmptyState({ status }: SessionEmptyStateProps) {
  return (
    <EmptyState
      icon={<CalendarClock size={20} />}
      artwork={
        <img
          src={EMPTY_STUDIO_ASSET.src}
          alt=""
          width={160}
          height={120}
          loading="lazy"
        />
      }
      title={LABELS[status]}
      note="Select an open slot in Explore Studios to book a session."
      action={
        <Link to="/app/marketplace" className="ss-btn ss-btn--primary ss-btn--sm">
          <span>Explore Studios</span>
          <ArrowUpRight size={14} aria-hidden="true" />
        </Link>
      }
    />
  );
}
