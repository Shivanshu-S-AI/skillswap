import { Hono } from "hono";
import {
  createOfferSchema,
  idParamSchema,
  offerListQuerySchema,
} from "../../shared/schemas";
import { fail, ok } from "../lib/http";
import type { AppEnv } from "../middleware/workspace.middleware";
import {
  createOffer,
  getOfferDetail,
  listOfferSlots,
  listOffers,
  listRecommendedOffers,
} from "../services/offers.service";

export const offerRoutes = new Hono<AppEnv>();

offerRoutes.get("/", async (c) => {
  const parsed = offerListQuerySchema.safeParse({
    q: c.req.query("q"),
    category: c.req.query("category"),
    level: c.req.query("level"),
    sort: c.req.query("sort"),
    featured: c.req.query("featured"),
    mentorId: c.req.query("mentorId"),
  });

  if (!parsed.success) {
    return fail(
      c,
      400,
      "INVALID_QUERY",
      "Invalid marketplace query parameters",
      parsed.error.flatten()
    );
  }

  const ws = c.get("workspace");
  const offers = await listOffers(c.env.DB, ws.id, parsed.data);
  return ok(c, offers, {
    total: offers.length,
    filters: parsed.data,
  });
});

offerRoutes.get("/recommended", async (c) => {
  const ws = c.get("workspace");
  const offers = await listRecommendedOffers(c.env.DB, ws.id, ws.activeMemberId);
  return ok(c, offers, { total: offers.length });
});

offerRoutes.post("/", async (c) => {
  let body: unknown;
  try {
    body = await c.req.json();
  } catch {
    return fail(c, 400, "INVALID_JSON", "Request body must be valid JSON");
  }

  const parsed = createOfferSchema.safeParse(body);
  if (!parsed.success) {
    return fail(
      c,
      400,
      "INVALID_OFFER",
      parsed.error.issues[0]?.message ?? "Invalid offer payload",
      parsed.error.flatten()
    );
  }

  const ws = c.get("workspace");
  const created = await createOffer(
    c.env.DB,
    ws.id,
    ws.activeMemberId,
    parsed.data
  );
  return ok(c, created, undefined, 201);
});

offerRoutes.get("/:id", async (c) => {
  const parsed = idParamSchema.safeParse({ id: c.req.param("id") });
  if (!parsed.success) {
    return fail(c, 400, "INVALID_OFFER_ID", "Invalid offer identifier", parsed.error.flatten());
  }

  const ws = c.get("workspace");
  const offer = await getOfferDetail(c.env.DB, ws.id, parsed.data.id);
  if (!offer) {
    return fail(c, 404, "OFFER_NOT_FOUND", "Offer not found");
  }

  return ok(c, offer);
});

offerRoutes.get("/:id/slots", async (c) => {
  const parsed = idParamSchema.safeParse({ id: c.req.param("id") });
  if (!parsed.success) {
    return fail(c, 400, "INVALID_OFFER_ID", "Invalid offer identifier", parsed.error.flatten());
  }

  const ws = c.get("workspace");
  const slots = await listOfferSlots(c.env.DB, ws.id, parsed.data.id);
  if (!slots) {
    return fail(c, 404, "OFFER_NOT_FOUND", "Offer not found");
  }

  return ok(c, slots, { total: slots.length });
});
