"use client";

/* -------------------------------------------------------------------------- */
/*  Form <-> API error bridge                                                 */
/*                                                                            */
/*  The API returns `fields` keyed by dotted path — exactly the shape          */
/*  react-hook-form uses for nested fields — so server-side validation can be  */
/*  attached to the right input without any per-form mapping.                  */
/* -------------------------------------------------------------------------- */

import type { FieldValues, Path, UseFormSetError } from "react-hook-form";

import { ApiClientError, errorMessage } from "./api-client";

/**
 * Attach an API failure to a form.
 * Field errors go onto their inputs; whatever is left over is returned as a
 * form-level message for `<FormError>` (`null` when every error was placed).
 */
export function applyApiError<T extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<T>,
): string | null {
  if (!(error instanceof ApiClientError) || !error.fields) {
    return errorMessage(error);
  }

  const entries = Object.entries(error.fields);
  if (entries.length === 0) return error.message;

  let placed = 0;
  for (const [path, message] of entries) {
    // `_` is the API's marker for an error on the object as a whole.
    if (path === "_") continue;
    setError(path as Path<T>, { type: "server", message });
    placed += 1;
  }

  return placed === entries.length ? null : error.message;
}
