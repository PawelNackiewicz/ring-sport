/* -------------------------------------------------------------------------- */
/*  Browser API client                                                        */
/*                                                                            */
/*  One place that knows the `{ data }` / `{ error }` envelope, so components  */
/*  deal in values and a typed `ApiClientError` instead of raw responses.      */
/* -------------------------------------------------------------------------- */

import type { ApiErrorCode, FieldErrors } from "@/lib/api/errors";
import type { PageMeta } from "@/lib/api/response";

export class ApiClientError extends Error {
  readonly code: ApiErrorCode;
  readonly status: number;
  readonly fields?: FieldErrors;

  constructor(
    code: ApiErrorCode,
    message: string,
    status: number,
    fields?: FieldErrors,
  ) {
    super(message);
    this.name = "ApiClientError";
    this.code = code;
    this.status = status;
    this.fields = fields;
  }
}

const NETWORK_ERROR_MESSAGE =
  "Brak połączenia z serwerem. Sprawdź sieć i spróbuj ponownie.";

type RequestOptions = {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  body?: unknown;
  signal?: AbortSignal;
};

type Envelope<T> =
  | { data: T; meta?: PageMeta }
  | { error: { code: ApiErrorCode; message: string; fields?: FieldErrors } };

async function request<T>(
  path: string,
  options: RequestOptions = {},
): Promise<{ data: T; meta?: PageMeta }> {
  let response: Response;

  try {
    response = await fetch(path, {
      method: options.method ?? "GET",
      signal: options.signal,
      // Cookies carry the session and the cart id — always send them.
      credentials: "same-origin",
      ...(options.body !== undefined && {
        headers: { "content-type": "application/json" },
        body: JSON.stringify(options.body),
      }),
    });
  } catch (error) {
    // An aborted request is a caller decision, not a failure to report.
    if (error instanceof DOMException && error.name === "AbortError") throw error;
    throw new ApiClientError("INTERNAL_ERROR", NETWORK_ERROR_MESSAGE, 0);
  }

  let payload: Envelope<T>;
  try {
    payload = (await response.json()) as Envelope<T>;
  } catch {
    throw new ApiClientError(
      "INTERNAL_ERROR",
      "Serwer zwrócił nieprawidłową odpowiedź.",
      response.status,
    );
  }

  if ("error" in payload) {
    throw new ApiClientError(
      payload.error.code,
      payload.error.message,
      response.status,
      payload.error.fields,
    );
  }

  return payload;
}

export const api = {
  get: <T>(path: string, signal?: AbortSignal) =>
    request<T>(path, { signal }),

  post: <T>(path: string, body?: unknown) =>
    request<T>(path, { method: "POST", body }),

  patch: <T>(path: string, body?: unknown) =>
    request<T>(path, { method: "PATCH", body }),

  delete: <T>(path: string, body?: unknown) =>
    request<T>(path, { method: "DELETE", body }),
};

/** Message for a caught error, falling back to something readable. */
export function errorMessage(error: unknown): string {
  if (error instanceof ApiClientError) return error.message;
  if (error instanceof Error && error.message) return error.message;
  return "Wystąpił nieoczekiwany błąd. Spróbuj ponownie.";
}
