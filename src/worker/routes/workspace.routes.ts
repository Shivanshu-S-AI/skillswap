import { Hono } from "hono";
import { switchMemberSchema } from "../../shared/schemas";
import { fail, ok } from "../lib/http";
import type { AppEnv } from "../middleware/workspace.middleware";
import {
  getWorkspaceState,
  resetWorkspace,
  switchWorkspaceMember,
} from "../services/workspace.service";

export const workspaceRoutes = new Hono<AppEnv>();

workspaceRoutes.get("/", async (c) => {
  const ws = c.get("workspace");
  const state = await getWorkspaceState(c.env.DB, ws);
  return ok(c, state);
});

workspaceRoutes.post("/member", async (c) => {
  let body: unknown;
  try {
    body = await c.req.json();
  } catch {
    return fail(c, 400, "INVALID_JSON", "Request body must be valid JSON");
  }

  const parsed = switchMemberSchema.safeParse(body);
  if (!parsed.success) {
    return fail(
      c,
      400,
      "INVALID_MEMBER_ID",
      "Invalid member selection",
      parsed.error.flatten()
    );
  }

  const ws = c.get("workspace");
  const state = await switchWorkspaceMember(
    c.env.DB,
    ws.id,
    parsed.data.memberId
  );
  return ok(c, state);
});

workspaceRoutes.post("/reset", async (c) => {
  const ws = c.get("workspace");
  const state = await resetWorkspace(c.env.DB, ws.id);
  return ok(c, state);
});
