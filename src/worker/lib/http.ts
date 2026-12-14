import type { Context } from "hono";
import type { ContentfulStatusCode } from "hono/utils/http-status";
import type { ApiError, ApiSuccess } from "../../shared/types";

export function ok<T>(
  c: Context,
  data: T,
  meta?: Record<string, unknown>,
  status: ContentfulStatusCode = 200
) {
  const payload: ApiSuccess<T> = meta ? { ok: true, data, meta } : { ok: true, data };
  return c.json(payload, status);
}

export function fail(
  c: Context,
  status: ContentfulStatusCode,
  code: string,
  message: string,
  details?: unknown
) {
  const payload: ApiError = {
    ok: false,
    error: details !== undefined ? { code, message, details } : { code, message },
  };
  return c.json(payload, status);
}
