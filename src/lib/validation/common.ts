/* -------------------------------------------------------------------------- */
/*  Shared zod primitives                                                     */
/*                                                                            */
/*  Every schema in this folder is imported by BOTH the route handler and the */
/*  matching react-hook-form form, so a rule is written exactly once. Messages */
/*  are Polish because they are rendered straight into the UI.                */
/* -------------------------------------------------------------------------- */

import { z } from "zod";

export const emailSchema = z
  .string({ error: "Podaj adres e-mail." })
  .trim()
  .min(1, { error: "Podaj adres e-mail." })
  .pipe(z.email({ error: "Nieprawidłowy adres e-mail." }))
  .transform((value) => value.toLowerCase());

/**
 * Password policy: at least 8 characters, at least one digit and one letter.
 * Shared by register, reset and change — never re-state it elsewhere.
 */
export const passwordSchema = z
  .string({ error: "Podaj hasło." })
  .min(8, { error: "Hasło musi mieć co najmniej 8 znaków." })
  .regex(/\d/, { error: "Hasło musi zawierać co najmniej jedną cyfrę." })
  .regex(/\p{L}/u, { error: "Hasło musi zawierać co najmniej jedną literę." });

/** Polish-ish phone input: digits, spaces, dashes and an optional `+` prefix. */
export const phoneSchema = z
  .string({ error: "Podaj numer telefonu." })
  .trim()
  .min(9, { error: "Numer telefonu jest za krótki." })
  .max(20, { error: "Numer telefonu jest za długi." })
  .regex(/^\+?[\d\s-]+$/, { error: "Nieprawidłowy numer telefonu." });

export const requiredText = (field: string, max = 120) =>
  z
    .string({ error: `Pole „${field}" jest wymagane.` })
    .trim()
    .min(1, { error: `Pole „${field}" jest wymagane.` })
    .max(max, { error: `Pole „${field}" może mieć maksymalnie ${max} znaków.` });

export const postalCodeSchema = z
  .string({ error: "Podaj kod pocztowy." })
  .trim()
  .regex(/^\d{2}-\d{3}$/, { error: "Kod pocztowy w formacie 00-000." });

export const addressSchema = z.object({
  street: requiredText("Ulica i numer"),
  postalCode: postalCodeSchema,
  city: requiredText("Miejscowość"),
  country: z.string().trim().min(1).max(60).default("Polska"),
});

export type AddressInput = z.infer<typeof addressSchema>;

/* -------------------------------------------------------------------------- */
/*  Query-string helpers                                                      */
/*                                                                            */
/*  Search params arrive as strings; these coerce and clamp them so a hand-   */
/*  edited URL can never crash a page.                                        */
/* -------------------------------------------------------------------------- */

/** A positive integer from a query param, falling back when absent/invalid. */
export const positiveInt = (fallback: number, max?: number) =>
  z
    .coerce
    .number()
    .int()
    .positive()
    .catch(fallback)
    .transform((value) => (max === undefined ? value : Math.min(value, max)));

/** A non-negative integer amount in grosze, e.g. a price filter bound. */
export const grosze = z.coerce.number().int().min(0).max(100_000_000);
