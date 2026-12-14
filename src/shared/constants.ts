export const OFFER_CATEGORIES = [
  "Systems",
  "Design",
  "Data",
  "Languages",
  "Music",
  "Craft",
] as const;

export const OFFER_LEVELS = ["Beginner", "Intermediate", "Advanced"] as const;

export const OFFER_DURATIONS = [30, 60] as const;

export const OFFER_SORT_OPTIONS = [
  "featured",
  "rating_desc",
  "cost_asc",
  "cost_desc",
] as const;

export const WALLET_ENTRY_CATEGORIES = [
  "initial_grant",
  "booking_debit",
  "booking_refund",
  "teaching_credit",
  "adjustment",
] as const;

export const SESSION_STATUSES = ["booked", "completed", "cancelled"] as const;

export type OfferCategory = (typeof OFFER_CATEGORIES)[number];
export type OfferLevel = (typeof OFFER_LEVELS)[number];
export type OfferDuration = (typeof OFFER_DURATIONS)[number];
export type OfferSort = (typeof OFFER_SORT_OPTIONS)[number];
export type WalletEntryCategory = (typeof WALLET_ENTRY_CATEGORIES)[number];
export type SessionStatusType = (typeof SESSION_STATUSES)[number];
