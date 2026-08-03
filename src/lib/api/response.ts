/* -------------------------------------------------------------------------- */
/*  API response envelope                                                     */
/*                                                                            */
/*  Success: { data, meta? }   Failure: { error: { code, message, fields? } }  */
/*  Every route handler returns one of these two shapes — no exceptions.      */
/* -------------------------------------------------------------------------- */

import { ApiError, type ApiErrorBody } from "./errors";

export type PageMeta = {
  page: number;
  perPage: number;
  total: number;
  totalPages: number;
};

export type ApiSuccess<T> = { data: T; meta?: PageMeta };
export type ApiFailure = { error: ApiErrorBody };
export type ApiResponse<T> = ApiSuccess<T> | ApiFailure;

/** 200 (or `status`) with `{ data }`, plus `{ meta }` for paginated lists. */
export function ok<T>(
  data: T,
  options: { meta?: PageMeta; status?: number } = {},
): Response {
  const body: ApiSuccess<T> = options.meta
    ? { data, meta: options.meta }
    : { data };

  return Response.json(body, { status: options.status ?? 200 });
}

/** `{ error }` with the status carried by the `ApiError`. */
export function fail(error: ApiError): Response {
  return Response.json({ error: error.toBody() } satisfies ApiFailure, {
    status: error.status,
  });
}
