import type { ItemResponse, ListResponse } from "./types";

/* -------------------------------------------------------------------------- */
/*  JSON response helpers — keep the envelope shape consistent across routes  */
/* -------------------------------------------------------------------------- */

/** `{ data: { ...item } }` for a single resource. */
export function jsonItem<T>(data: T): Response {
  return Response.json({ data } satisfies ItemResponse<T>);
}

/** `{ data: [...], meta: {...} }` — pass through an already-built list. */
export function jsonList<T>(payload: ListResponse<T>): Response {
  return Response.json(payload);
}

/** `{ error, status }` with a matching HTTP status code. */
export function jsonError(error: string, status: number): Response {
  return Response.json({ error, status }, { status });
}

/** Catch-all for unexpected failures inside a handler. */
export function jsonServerError(): Response {
  return jsonError("Internal server error", 500);
}
