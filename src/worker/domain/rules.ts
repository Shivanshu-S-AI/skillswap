import type { ContentfulStatusCode } from "hono/utils/http-status";

export const MAX_ACTIVE_BOOKINGS = 3;
export const FULL_REFUND_WINDOW_MS = 2 * 60 * 60 * 1000;

export class ServiceError extends Error {
  readonly status: ContentfulStatusCode;
  readonly code: string;
  readonly details?: unknown;

  constructor(
    status: ContentfulStatusCode,
    code: string,
    message: string,
    details?: unknown
  ) {
    super(message);
    this.name = "ServiceError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export function calculateCancellationRefund(
  creditCost: number,
  slotStartsAtIso: string,
  nowMs: number = Date.now()
): { refundCredits: number; refundPolicy: "full" | "half" } {
  const startMs = Date.parse(slotStartsAtIso);
  const msUntilStart = startMs - nowMs;

  if (msUntilStart >= FULL_REFUND_WINDOW_MS) {
    return { refundCredits: creditCost, refundPolicy: "full" };
  }

  return {
    refundCredits: Math.floor(creditCost / 2),
    refundPolicy: "half",
  };
}

export function isSlotInPast(
  slotStartsAtIso: string,
  nowMs: number = Date.now()
): boolean {
  return Date.parse(slotStartsAtIso) <= nowMs;
}

export function canCompleteSession(
  status: string,
  slotStartsAtIso: string,
  nowMs: number = Date.now()
): boolean {
  return status === "booked" && Date.parse(slotStartsAtIso) <= nowMs;
}

export function generateCode(prefix: string): string {
  const bytes = new Uint8Array(4);
  crypto.getRandomValues(bytes);
  const num =
    ((bytes[0] << 24) | (bytes[1] << 16) | (bytes[2] << 8) | bytes[3]) >>> 0;
  const suffix = (num % 900000 + 100000).toString(10);
  return `${prefix}-${suffix}`;
}

export function generateId(prefix: string): string {
  return `${prefix}_${crypto.randomUUID().replace(/-/g, "").slice(0, 16)}`;
}
