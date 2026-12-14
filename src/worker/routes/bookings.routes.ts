import { Hono } from "hono";
import {
  createBookingSchema,
  idParamSchema,
  submitRatingSchema,
} from "../../shared/schemas";
import { fail, ok } from "../lib/http";
import type { AppEnv } from "../middleware/workspace.middleware";
import {
  cancelBooking,
  completeBooking,
  createBooking,
  submitBookingRating,
} from "../services/bookings.service";

export const bookingRoutes = new Hono<AppEnv>();

bookingRoutes.post("/", async (c) => {
  let body: unknown;
  try {
    body = await c.req.json();
  } catch {
    return fail(c, 400, "INVALID_JSON", "Request body must be valid JSON");
  }

  const parsed = createBookingSchema.safeParse(body);
  if (!parsed.success) {
    return fail(
      c,
      400,
      "INVALID_BOOKING",
      parsed.error.issues[0]?.message ?? "Invalid booking payload",
      parsed.error.flatten()
    );
  }

  const ws = c.get("workspace");
  const result = await createBooking(
    c.env.DB,
    ws.id,
    ws.activeMemberId,
    parsed.data
  );
  return ok(c, result, undefined, 201);
});

bookingRoutes.post("/:id/cancel", async (c) => {
  const idParsed = idParamSchema.safeParse({ id: c.req.param("id") });
  if (!idParsed.success) {
    return fail(c, 400, "INVALID_BOOKING_ID", "Invalid booking identifier", idParsed.error.flatten());
  }

  const ws = c.get("workspace");
  const result = await cancelBooking(
    c.env.DB,
    ws.id,
    ws.activeMemberId,
    idParsed.data.id
  );
  return ok(c, result);
});

bookingRoutes.post("/:id/complete", async (c) => {
  const idParsed = idParamSchema.safeParse({ id: c.req.param("id") });
  if (!idParsed.success) {
    return fail(c, 400, "INVALID_BOOKING_ID", "Invalid booking identifier", idParsed.error.flatten());
  }

  const ws = c.get("workspace");
  const result = await completeBooking(
    c.env.DB,
    ws.id,
    ws.activeMemberId,
    idParsed.data.id
  );
  return ok(c, result);
});

bookingRoutes.post("/:id/rating", async (c) => {
  const idParsed = idParamSchema.safeParse({ id: c.req.param("id") });
  if (!idParsed.success) {
    return fail(c, 400, "INVALID_BOOKING_ID", "Invalid booking identifier", idParsed.error.flatten());
  }

  let body: unknown;
  try {
    body = await c.req.json();
  } catch {
    return fail(c, 400, "INVALID_JSON", "Request body must be valid JSON");
  }

  const parsed = submitRatingSchema.safeParse(body);
  if (!parsed.success) {
    return fail(
      c,
      400,
      "INVALID_RATING",
      parsed.error.issues[0]?.message ?? "Invalid rating payload",
      parsed.error.flatten()
    );
  }

  const ws = c.get("workspace");
  const result = await submitBookingRating(
    c.env.DB,
    ws.id,
    ws.activeMemberId,
    idParsed.data.id,
    parsed.data
  );
  return ok(c, result, undefined, 201);
});
