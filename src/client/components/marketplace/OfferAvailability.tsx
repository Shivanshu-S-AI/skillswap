import { CalendarCheck2, Lock } from "lucide-react";
import { Badge } from "../ui";

export interface OfferAvailabilityProps {
  openSlotCount: number;
  isFullyBooked: boolean;
}

export function OfferAvailability({
  openSlotCount,
  isFullyBooked,
}: OfferAvailabilityProps) {
  if (isFullyBooked || openSlotCount === 0) {
    return (
      <Badge tone="vermilion">
        <Lock size={11} strokeWidth={2} aria-hidden="true" />
        <span>Fully Booked</span>
      </Badge>
    );
  }

  return (
    <Badge tone="forest">
      <CalendarCheck2 size={11} strokeWidth={2} aria-hidden="true" />
      <span className="tabular-nums">
        {openSlotCount} {openSlotCount === 1 ? "slot" : "slots"}
      </span>
    </Badge>
  );
}
