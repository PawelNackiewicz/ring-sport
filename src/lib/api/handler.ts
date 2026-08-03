import "server-only";

/* -------------------------------------------------------------------------- */
/*  Route handler plumbing                                                    */
/*                                                                            */
/*  `route()` wraps a handler so that:                                        */
/*    - an `ApiError` thrown anywhere becomes its `{ error }` response,        */
/*    - a `ZodError` becomes a 400 with per-field messages,                    */
/*    - anything else is logged and becomes a generic 500.                    */
/*  Handlers can therefore just throw and stay readable.                      */
/* -------------------------------------------------------------------------- */

import type { NextRequest } from "next/server";
import { z, ZodError, type ZodType } from "zod";

import { getSession } from "@/lib/auth/session";
import type { User } from "@/lib/db/types";

import { ApiError, apiErrors, type FieldErrors } from "./errors";
import { fail } from "./response";

/** Turn zod issues into `{ "customer.email": "…" }`. First message per path wins. */
export function fieldErrorsFrom(error: ZodError): FieldErrors {
  const fields: FieldErrors = {};
  for (const issue of error.issues) {
    const path = issue.path.join(".");
    const key = path === "" ? "_" : path;
    if (!(key in fields)) fields[key] = issue.message;
  }
  return fields;
}

function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error;

  if (error instanceof ZodError) {
    return apiErrors.validation(
      "Dane w formularzu są nieprawidłowe.",
      fieldErrorsFrom(error),
    );
  }

  return apiErrors.internal();
}

type Handler<Context> = (
  request: NextRequest,
  context: Context,
) => Promise<Response>;

/** Wrap a route handler with the shared error envelope. */
export function route<Context>(handler: Handler<Context>): Handler<Context> {
  return async (request, context) => {
    try {
      return await handler(request, context);
    } catch (error) {
      const apiError = toApiError(error);

      // Only unexpected failures are noise worth logging; a 400 is not a bug.
      if (apiError.status >= 500) {
        console.error(`${request.method} ${request.nextUrl.pathname} failed:`, error);
      }

      return fail(apiError);
    }
  };
}

/* -------------------------------------------------------------------------- */
/*  Input parsing                                                             */
/* -------------------------------------------------------------------------- */

/**
 * Parse and validate a JSON body. A malformed body is a validation error, not
 * a crash, so a bad client gets a 400 with a readable message.
 */
export async function parseBody<T>(
  request: NextRequest,
  schema: ZodType<T>,
): Promise<T> {
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    throw apiErrors.validation("Treść żądania musi być poprawnym JSON-em.");
  }

  const result = schema.safeParse(raw);
  if (!result.success) {
    throw apiErrors.validation(
      "Dane w formularzu są nieprawidłowe.",
      fieldErrorsFrom(result.error),
    );
  }
  return result.data;
}

/** Parse and validate query parameters against a schema. */
export function parseQuery<T>(
  input: Record<string, string>,
  schema: ZodType<T>,
): T {
  const result = schema.safeParse(input);
  if (!result.success) {
    throw apiErrors.validation(
      "Nieprawidłowe parametry zapytania.",
      fieldErrorsFrom(result.error),
    );
  }
  return result.data;
}

/** Validate a dynamic route segment (e.g. a slug or an id). */
export function parseParam(value: string, label: string): string {
  const result = z.string().trim().min(1).max(120).safeParse(value);
  if (!result.success) {
    throw apiErrors.validation(`Nieprawidłowy parametr: ${label}.`);
  }
  return result.data;
}

/* -------------------------------------------------------------------------- */
/*  Auth guard                                                                */
/* -------------------------------------------------------------------------- */

/** The signed-in user, or a thrown 401. */
export async function requireAuth(): Promise<User> {
  const session = await getSession();
  if (!session) throw apiErrors.unauthorized();
  return session.user;
}
