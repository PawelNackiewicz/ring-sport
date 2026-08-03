import { NextRequest } from "next/server";

/* -------------------------------------------------------------------------- */
/*  Request helpers                                                           */
/*                                                                            */
/*  Route handlers are plain functions, so tests call them directly with a     */
/*  hand-built `NextRequest` instead of booting a server.                      */
/* -------------------------------------------------------------------------- */

const ORIGIN = "http://localhost:3000";

let ipCounter = 0;

/**
 * Each request gets its own client IP by default, so the per-IP rate limiter —
 * which keeps its counters for the whole process — cannot leak between tests.
 * Pass an explicit `ip` when a test needs several requests to share a bucket.
 */
function nextIp(): string {
  ipCounter += 1;
  return `10.0.0.${ipCounter % 250}`;
}

export function jsonRequest(
  path: string,
  init: { method?: string; body?: unknown; ip?: string } = {},
): NextRequest {
  const headers = new Headers({ "x-forwarded-for": init.ip ?? nextIp() });
  if (init.body !== undefined) headers.set("content-type", "application/json");

  return new NextRequest(`${ORIGIN}${path}`, {
    method: init.method ?? (init.body === undefined ? "GET" : "POST"),
    headers,
    ...(init.body !== undefined && { body: JSON.stringify(init.body) }),
  });
}

/** A GET with a query string, e.g. `getRequest("/api/products", "sort=newest")`. */
export function getRequest(path: string, query = ""): NextRequest {
  return jsonRequest(query ? `${path}?${query}` : path);
}

/* -------------------------------------------------------------------------- */
/*  Response helpers                                                          */
/* -------------------------------------------------------------------------- */

export type ApiEnvelope<T> = {
  status: number;
  data?: T;
  meta?: { page: number; perPage: number; total: number; totalPages: number };
  error?: { code: string; message: string; fields?: Record<string, string> };
};

/** Unwrap the `{ data }` / `{ error }` envelope together with the status. */
export async function readJson<T>(response: Response): Promise<ApiEnvelope<T>> {
  const body = (await response.json()) as Record<string, unknown>;
  return { status: response.status, ...body } as ApiEnvelope<T>;
}

/** Unwrap a successful response, failing loudly with the API's own message. */
export async function expectData<T>(response: Response): Promise<T> {
  const body = await readJson<T>(response);
  if (body.data === undefined) {
    throw new Error(
      `Expected data, got ${body.status}: ${body.error?.code} ${body.error?.message}`,
    );
  }
  return body.data;
}
