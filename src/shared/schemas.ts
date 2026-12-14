import { z } from "zod";
import {
  OFFER_CATEGORIES,
  OFFER_LEVELS,
  OFFER_SORT_OPTIONS,
  SESSION_STATUSES,
  WALLET_ENTRY_CATEGORIES,
} from "./constants";

export {
  OFFER_CATEGORIES,
  OFFER_DURATIONS,
  OFFER_LEVELS,
  OFFER_SORT_OPTIONS,
  SESSION_STATUSES,
  WALLET_ENTRY_CATEGORIES,
  type OfferCategory,
  type OfferDuration,
  type OfferLevel,
  type OfferSort,
  type SessionStatusType,
  type WalletEntryCategory,
} from "./constants";

export const offerCategorySchema = z.enum(OFFER_CATEGORIES);
export const offerLevelSchema = z.enum(OFFER_LEVELS);
export const offerSortSchema = z.enum(OFFER_SORT_OPTIONS);
export const walletCategorySchema = z.enum(WALLET_ENTRY_CATEGORIES);
export const sessionStatusSchema = z.enum(SESSION_STATUSES);

export const offerListQuerySchema = z.object({
  q: z
    .string()
    .trim()
    .max(100, "Search query is too long")
    .optional()
    .transform((v) => (v && v.length > 0 ? v : undefined)),
  category: z
    .string()
    .optional()
    .transform((v) => (v && v !== "all" ? v : undefined))
    .pipe(offerCategorySchema.optional()),
  level: z
    .string()
    .optional()
    .transform((v) => (v && v !== "all" ? v : undefined))
    .pipe(offerLevelSchema.optional()),
  sort: z
    .string()
    .optional()
    .transform((v) => (v && v.length > 0 ? v : "featured"))
    .pipe(offerSortSchema),
  featured: z
    .enum(["true", "false"])
    .optional()
    .transform((v) => (v === undefined ? undefined : v === "true")),
  mentorId: z.string().trim().min(1).max(64).optional(),
});

export const idParamSchema = z.object({
  id: z
    .string()
    .trim()
    .min(1, "ID is required")
    .max(64, "ID is too long")
    .regex(/^[a-zA-Z0-9_-]+$/, "Invalid ID format"),
});

export const sessionQuerySchema = z.object({
  status: z
    .string()
    .optional()
    .transform((v) => (v && v !== "all" ? v : undefined))
    .pipe(sessionStatusSchema.optional()),
});

export const walletQuerySchema = z.object({
  category: z
    .string()
    .optional()
    .transform((v) => (v && v !== "all" ? v : undefined))
    .pipe(walletCategorySchema.optional()),
});

export const switchMemberSchema = z.object({
  memberId: z
    .string()
    .trim()
    .min(1, "Member ID is required")
    .max(64)
    .regex(/^[a-zA-Z0-9_-]+$/, "Invalid member ID"),
});

export const createBookingSchema = z.object({
  offerId: z
    .string()
    .trim()
    .min(1, "Offer ID is required")
    .max(64)
    .regex(/^[a-zA-Z0-9_-]+$/, "Invalid offer ID"),
  slotId: z
    .string()
    .trim()
    .min(1, "Slot ID is required")
    .max(64)
    .regex(/^[a-zA-Z0-9_-]+$/, "Invalid slot ID"),
  note: z.string().trim().max(240, "Note is too long").optional(),
});

export const submitRatingSchema = z.object({
  score: z
    .number()
    .int("Rating must be a whole number")
    .min(1, "Rating must be between 1 and 5")
    .max(5, "Rating must be between 1 and 5"),
  comment: z
    .string()
    .trim()
    .max(300, "Comment is too long")
    .optional()
    .default(""),
});

const isoDateStringSchema = z
  .string()
  .trim()
  .refine((val) => !Number.isNaN(Date.parse(val)) && val.includes("T"), {
    message: "Malformed ISO-8601 slot timestamp",
  });

export const createOfferSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Skill title must be at least 3 characters")
    .max(80, "Skill title is too long"),
  summary: z
    .string()
    .trim()
    .min(5, "Session focus must be at least 5 characters")
    .max(180, "Session focus is too long"),
  category: offerCategorySchema,
  level: offerLevelSchema,
  durationMinutes: z.union([z.literal(30), z.literal(60)]),
  creditCost: z
    .number()
    .int("Credit cost must be a whole number")
    .min(1, "Credit cost must be between 1 and 5")
    .max(5, "Credit cost must be between 1 and 5"),
  slots: z
    .array(isoDateStringSchema)
    .min(1, "At least one future time slot is required")
    .max(12, "Maximum 12 slots per offer"),
});

export type OfferListQuery = z.infer<typeof offerListQuerySchema>;
export type SwitchMemberInput = z.infer<typeof switchMemberSchema>;
export type CreateBookingInput = z.infer<typeof createBookingSchema>;
export type SubmitRatingInput = z.infer<typeof submitRatingSchema>;
export type CreateOfferInput = z.infer<typeof createOfferSchema>;
