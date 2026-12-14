import { Hono } from "hono";
import { ServiceError } from "./domain/rules";
import { fail } from "./lib/http";
import {
  workspaceMiddleware,
  type AppEnv,
} from "./middleware/workspace.middleware";
import { accountRoutes } from "./routes/account.routes";
import { bookingRoutes } from "./routes/bookings.routes";
import { healthRoutes } from "./routes/health.routes";
import { memberRoutes } from "./routes/members.routes";
import { offerRoutes } from "./routes/offers.routes";
import { workspaceRoutes } from "./routes/workspace.routes";

export const app = new Hono<AppEnv>();

app.use("/api/*", async (c, next) => {
  const startedAt = Date.now();
  await next();
  console.log(
    JSON.stringify({
      message: "api request",
      method: c.req.method,
      path: c.req.path,
      status: c.res.status,
      durationMs: Date.now() - startedAt,
    })
  );
});

app.route("/api/health", healthRoutes);

// All application data routes run inside a server-managed isolated visitor workspace
app.use("/api/workspace", workspaceMiddleware);
app.use("/api/workspace/*", workspaceMiddleware);
app.use("/api/members", workspaceMiddleware);
app.use("/api/members/*", workspaceMiddleware);
app.use("/api/offers", workspaceMiddleware);
app.use("/api/offers/*", workspaceMiddleware);
app.use("/api/bookings", workspaceMiddleware);
app.use("/api/bookings/*", workspaceMiddleware);
app.use("/api/wallet", workspaceMiddleware);
app.use("/api/wallet/*", workspaceMiddleware);
app.use("/api/sessions", workspaceMiddleware);
app.use("/api/sessions/*", workspaceMiddleware);
app.use("/api/mentor", workspaceMiddleware);
app.use("/api/mentor/*", workspaceMiddleware);

app.route("/api/workspace", workspaceRoutes);
app.route("/api/members", memberRoutes);
app.route("/api/offers", offerRoutes);
app.route("/api/bookings", bookingRoutes);
app.route("/api", accountRoutes);

app.all("/api/*", (c) => {
  return fail(c, 404, "NOT_FOUND", "API route not found");
});

app.onError((err, c) => {
  if (err instanceof ServiceError) {
    return fail(c, err.status, err.code, err.message, err.details);
  }

  console.error(
    JSON.stringify({
      message: "unhandled worker error",
      path: c.req.path,
      error: err instanceof Error ? err.message : String(err),
    })
  );
  return fail(c, 500, "INTERNAL_ERROR", "Internal server error");
});

export default app satisfies ExportedHandler<Env>;
