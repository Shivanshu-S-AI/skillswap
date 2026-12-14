import { getCookie, setCookie } from "hono/cookie";
import { createMiddleware } from "hono/factory";
import {
  ensureWorkspace,
  type WorkspaceRecord,
} from "../services/workspace.service";

export const WORKSPACE_COOKIE_NAME = "skillswap_ws";

export interface AppEnv {
  Bindings: Env;
  Variables: {
    workspace: WorkspaceRecord;
  };
}

export const workspaceMiddleware = createMiddleware<AppEnv>(async (c, next) => {
  const cookieWsId = getCookie(c, WORKSPACE_COOKIE_NAME);
  const { workspace, created } = await ensureWorkspace(c.env.DB, cookieWsId);

  c.set("workspace", workspace);

  if (created || cookieWsId !== workspace.id) {
    const isHttps = c.req.url.startsWith("https://");
    setCookie(c, WORKSPACE_COOKIE_NAME, workspace.id, {
      httpOnly: true,
      sameSite: "Lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
      secure: isHttps,
    });
  }

  await next();
});
