import { Hono } from "hono";
import { fail, ok } from "../lib/http";
import type { AppEnv } from "../middleware/workspace.middleware";

export const healthRoutes = new Hono<AppEnv>();

healthRoutes.get("/", async (c) => {
  try {
    const check = await c.env.DB.prepare("SELECT 1 AS alive").first<{ alive: number }>();
    return ok(c, {
      status: "ok",
      phase: 2,
      database: check?.alive === 1 ? "connected" : "degraded",
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    console.error(
      JSON.stringify({
        message: "health check database failure",
        error: err instanceof Error ? err.message : String(err),
      })
    );
    return fail(c, 503, "DB_UNAVAILABLE", "Database connection failed");
  }
});
