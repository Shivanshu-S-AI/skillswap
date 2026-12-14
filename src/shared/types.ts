import type {
  OfferCategory,
  OfferLevel,
  SessionStatusType,
  WalletEntryCategory,
} from "./constants";

export interface ApiSuccess<T> {
  ok: true;
  data: T;
  meta?: Record<string, unknown>;
}

export interface ApiError {
  ok: false;
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}

export type ApiResponse<T> = ApiSuccess<T> | ApiError;

export interface MemberSummary {
  id: string;
  handle: string;
  name: string;
  department: string;
  yearLabel: string;
  bio: string;
  avatarCode: string;
  accentColor: string;
  creditBalance: number;
  offerCount: number;
}

export interface WorkspaceState {
  workspaceId: string;
  activeMember: MemberSummary;
  members: MemberSummary[];
}

export interface OfferSummary {
  id: string;
  serialCode: string;
  mentorId: string;
  mentorName: string;
  mentorHandle: string;
  mentorDepartment: string;
  mentorAvatarCode: string;
  mentorAccentColor: string;
  title: string;
  summary: string;
  category: OfferCategory;
  level: OfferLevel;
  durationMinutes: 30 | 60;
  creditCost: number;
  isFeatured: boolean;
  status: "active" | "paused" | "archived";
  averageRating: number | null;
  ratingCount: number;
  openSlotCount: number;
  totalSlotCount: number;
  nextSlotAt: string | null;
  isFullyBooked: boolean;
}

export interface SlotItem {
  id: string;
  offerId: string;
  startsAt: string;
  endsAt: string;
  status: "open" | "reserved" | "booked" | "cancelled";
  isPast: boolean;
}

export interface RatingItem {
  id: string;
  offerId: string;
  bookingId: string | null;
  raterId: string;
  raterName: string;
  raterAvatarCode: string;
  raterAccentColor: string;
  score: number;
  comment: string;
  createdAt: string;
}

export interface OfferDetail extends OfferSummary {
  mentorYearLabel: string;
  mentorBio: string;
  slots: SlotItem[];
  ratings: RatingItem[];
}

export interface WalletEntryItem {
  id: string;
  entryCode: string;
  memberId: string;
  bookingId: string | null;
  bookingCode: string | null;
  offerId: string | null;
  offerTitle: string | null;
  category: WalletEntryCategory;
  amountCredits: number;
  note: string;
  createdAt: string;
}

export interface WalletSummary {
  memberId: string;
  balanceCredits: number;
  totalEarned: number;
  totalSpent: number;
  totalRefunded: number;
  totalGranted: number;
  entryCount: number;
  entries: WalletEntryItem[];
}

export interface SessionItem {
  id: string;
  bookingCode: string;
  offerId: string;
  offerSerialCode: string;
  offerTitle: string;
  category: OfferCategory;
  durationMinutes: 30 | 60;
  creditCost: number;
  slotId: string;
  startsAt: string;
  endsAt: string;
  mentorId: string;
  mentorName: string;
  mentorAvatarCode: string;
  learnerId: string;
  learnerName: string;
  learnerAvatarCode: string;
  status: SessionStatusType;
  note: string | null;
  createdAt: string;
  hasRating: boolean;
  ratingScore: number | null;
  canCancel: boolean;
  canComplete: boolean;
  canRate: boolean;
  estimatedRefund: number | null;
}

export interface SessionsOverview {
  memberId: string;
  counts: {
    booked: number;
    completed: number;
    cancelled: number;
  };
  sessions: SessionItem[];
}

export interface MentorDeskOverview {
  memberId: string;
  offers: OfferSummary[];
  incomingBookings: SessionItem[];
  stats: {
    activeOffers: number;
    openSlots: number;
    incomingCount: number;
    completedCount: number;
    averageRating: number | null;
  };
}

export interface BookingResult {
  booking: SessionItem;
  walletBalance: number;
}

export interface CancelBookingResult {
  bookingId: string;
  bookingCode: string;
  refundCredits: number;
  refundPolicy: "full" | "half";
  walletBalance: number;
}

export interface CompleteSessionResult {
  bookingId: string;
  bookingCode: string;
  earnedCredits: number;
  walletBalance: number;
}

export interface SubmitRatingResult {
  rating: RatingItem;
  offerAverageRating: number;
  offerRatingCount: number;
}
