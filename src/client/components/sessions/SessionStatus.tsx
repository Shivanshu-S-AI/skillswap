import type { SessionStatusType } from "../../../shared/constants";
import { Badge, type BadgeTone } from "../ui";

export interface SessionStatusProps {
  status: SessionStatusType;
}

const STATUS_MAP: Record<SessionStatusType, { label: string; tone: BadgeTone }> = {
  booked: { label: "Booked", tone: "burgundy" },
  completed: { label: "Completed", tone: "forest" },
  cancelled: { label: "Cancelled", tone: "neutral" },
};

export function SessionStatus({ status }: SessionStatusProps) {
  const cfg = STATUS_MAP[status];
  return <Badge tone={cfg.tone}>{cfg.label}</Badge>;
}
