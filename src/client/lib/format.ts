export function formatShortDate(iso: string): string {
  const date = new Date(iso);
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

export function formatSlotDay(iso: string): string {
  const date = new Date(iso);
  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  }).format(date);
}

export function formatSlotRange(startsAt: string, endsAt: string): string {
  const start = new Date(startsAt);
  const end = new Date(endsAt);
  const timeFmt = new Intl.DateTimeFormat("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  return `${timeFmt.format(start)}–${timeFmt.format(end)}`;
}

export function formatWalletCategoryLabel(category: string): string {
  switch (category) {
    case "initial_grant":
      return "Initial Grant";
    case "booking_debit":
      return "Booking Debit";
    case "booking_refund":
      return "Booking Refund";
    case "teaching_credit":
      return "Teaching Credit";
    case "adjustment":
      return "Adjustment";
    default:
      return category;
  }
}
