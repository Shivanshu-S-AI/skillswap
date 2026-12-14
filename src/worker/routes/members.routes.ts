import { Hono } from "hono";
import {
  idParamSchema,
  sessionQuerySchema,
  walletQuerySchema,
} from "../../shared/schemas";
import { fail, ok } from "../lib/http";
import type { AppEnv } from "../middleware/workspace.middleware";
import { getMemberById, listMembers } from "../services/members.service";
import {
  getMemberSessions,
  getMentorDeskOverview,
} from "../services/sessions.service";
import { getMemberWallet } from "../services/wallet.service";

export const memberRoutes = new Hono<AppEnv>();

memberRoutes.get("/", async (c) => {
  const ws = c.get("workspace");
  const members = await listMembers(c.env.DB, ws.id);
  return ok(c, members, { total: members.length, activeMemberId: ws.activeMemberId });
});

memberRoutes.get("/:id", async (c) => {
  const parsed = idParamSchema.safeParse({ id: c.req.param("id") });
  if (!parsed.success) {
    return fail(c, 400, "INVALID_MEMBER_ID", "Invalid member identifier", parsed.error.flatten());
  }

  const ws = c.get("workspace");
  const member = await getMemberById(c.env.DB, ws.id, parsed.data.id);
  if (!member) {
    return fail(c, 404, "MEMBER_NOT_FOUND", "Member not found");
  }

  return ok(c, member);
});

memberRoutes.get("/:id/wallet", async (c) => {
  const idParsed = idParamSchema.safeParse({ id: c.req.param("id") });
  if (!idParsed.success) {
    return fail(c, 400, "INVALID_MEMBER_ID", "Invalid member identifier", idParsed.error.flatten());
  }

  const ws = c.get("workspace");
  if (idParsed.data.id !== ws.activeMemberId) {
    return fail(c, 403, "FORBIDDEN", "Switch to this member before accessing their wallet");
  }

  const queryParsed = walletQuerySchema.safeParse({
    category: c.req.query("category"),
  });
  if (!queryParsed.success) {
    return fail(c, 400, "INVALID_QUERY", "Invalid wallet filter", queryParsed.error.flatten());
  }

  const wallet = await getMemberWallet(
    c.env.DB,
    ws.id,
    ws.activeMemberId,
    queryParsed.data.category
  );
  if (!wallet) {
    return fail(c, 404, "MEMBER_NOT_FOUND", "Member not found");
  }

  return ok(c, wallet);
});

memberRoutes.get("/:id/sessions", async (c) => {
  const idParsed = idParamSchema.safeParse({ id: c.req.param("id") });
  if (!idParsed.success) {
    return fail(c, 400, "INVALID_MEMBER_ID", "Invalid member identifier", idParsed.error.flatten());
  }

  const ws = c.get("workspace");
  if (idParsed.data.id !== ws.activeMemberId) {
    return fail(c, 403, "FORBIDDEN", "Switch to this member before accessing their sessions");
  }

  const queryParsed = sessionQuerySchema.safeParse({
    status: c.req.query("status"),
  });
  if (!queryParsed.success) {
    return fail(c, 400, "INVALID_QUERY", "Invalid session status filter", queryParsed.error.flatten());
  }

  const overview = await getMemberSessions(
    c.env.DB,
    ws.id,
    ws.activeMemberId,
    queryParsed.data.status
  );
  if (!overview) {
    return fail(c, 404, "MEMBER_NOT_FOUND", "Member not found");
  }

  return ok(c, overview);
});

memberRoutes.get("/:id/mentor", async (c) => {
  const idParsed = idParamSchema.safeParse({ id: c.req.param("id") });
  if (!idParsed.success) {
    return fail(c, 400, "INVALID_MEMBER_ID", "Invalid member identifier", idParsed.error.flatten());
  }

  const ws = c.get("workspace");
  if (idParsed.data.id !== ws.activeMemberId) {
    return fail(c, 403, "FORBIDDEN", "Switch to this member before accessing their mentor desk");
  }

  const overview = await getMentorDeskOverview(c.env.DB, ws.id, ws.activeMemberId);
  if (!overview) {
    return fail(c, 404, "MEMBER_NOT_FOUND", "Member not found");
  }

  return ok(c, overview);
});
