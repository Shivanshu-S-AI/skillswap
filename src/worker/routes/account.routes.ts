import { Hono } from "hono";
import { sessionQuerySchema, walletQuerySchema } from "../../shared/schemas";
import { fail, ok } from "../lib/http";
import type { AppEnv } from "../middleware/workspace.middleware";
import {
  getMemberSessions,
  getMentorDeskOverview,
} from "../services/sessions.service";
import { formatWalletCsv, getMemberWallet } from "../services/wallet.service";

export const accountRoutes = new Hono<AppEnv>();

accountRoutes.get("/wallet", async (c) => {
  const queryParsed = walletQuerySchema.safeParse({
    category: c.req.query("category"),
  });
  if (!queryParsed.success) {
    return fail(c, 400, "INVALID_QUERY", "Invalid wallet filter", queryParsed.error.flatten());
  }

  const ws = c.get("workspace");
  const wallet = await getMemberWallet(
    c.env.DB,
    ws.id,
    ws.activeMemberId,
    queryParsed.data.category
  );
  if (!wallet) {
    return fail(c, 404, "MEMBER_NOT_FOUND", "Active member not found");
  }
  return ok(c, wallet);
});

accountRoutes.get("/wallet/export.csv", async (c) => {
  const ws = c.get("workspace");
  const wallet = await getMemberWallet(c.env.DB, ws.id, ws.activeMemberId);
  if (!wallet) {
    return fail(c, 404, "MEMBER_NOT_FOUND", "Active member not found");
  }

  const csv = formatWalletCsv(wallet);
  return new Response(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="skillswap-ledger-${ws.activeMemberId}.csv"`,
      "Cache-Control": "no-store",
    },
  });
});

accountRoutes.get("/sessions", async (c) => {
  const queryParsed = sessionQuerySchema.safeParse({
    status: c.req.query("status"),
  });
  if (!queryParsed.success) {
    return fail(c, 400, "INVALID_QUERY", "Invalid session status filter", queryParsed.error.flatten());
  }

  const ws = c.get("workspace");
  const overview = await getMemberSessions(
    c.env.DB,
    ws.id,
    ws.activeMemberId,
    queryParsed.data.status
  );
  if (!overview) {
    return fail(c, 404, "MEMBER_NOT_FOUND", "Active member not found");
  }
  return ok(c, overview);
});

accountRoutes.get("/mentor", async (c) => {
  const ws = c.get("workspace");
  const overview = await getMentorDeskOverview(c.env.DB, ws.id, ws.activeMemberId);
  if (!overview) {
    return fail(c, 404, "MEMBER_NOT_FOUND", "Active member not found");
  }
  return ok(c, overview);
});
