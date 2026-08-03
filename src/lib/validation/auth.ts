/* -------------------------------------------------------------------------- */
/*  Auth — request/form schemas                                               */
/* -------------------------------------------------------------------------- */

import { z } from "zod";

import {
  emailSchema,
  passwordSchema,
  phoneSchema,
  requiredText,
} from "./common";

export const registerSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
  firstName: requiredText("Imię", 60),
  lastName: requiredText("Nazwisko", 60),
  phone: phoneSchema.optional(),
});
export type RegisterInput = z.infer<typeof registerSchema>;

/**
 * Login deliberately does NOT reuse `passwordSchema`: an existing account may
 * predate a policy change, and echoing the policy on a failed login leaks
 * nothing useful. Wrong credentials always fail with `INVALID_CREDENTIALS`.
 */
export const loginSchema = z.object({
  email: emailSchema,
  password: z.string({ error: "Podaj hasło." }).min(1, { error: "Podaj hasło." }),
});
export type LoginInput = z.infer<typeof loginSchema>;

export const forgotPasswordSchema = z.object({ email: emailSchema });
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;

export const resetPasswordSchema = z.object({
  token: z
    .string({ error: "Brak tokenu resetu hasła." })
    .min(1, { error: "Brak tokenu resetu hasła." }),
  password: passwordSchema,
});
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;

export const changePasswordSchema = z
  .object({
    currentPassword: z
      .string({ error: "Podaj obecne hasło." })
      .min(1, { error: "Podaj obecne hasło." }),
    newPassword: passwordSchema,
  })
  .refine((data) => data.currentPassword !== data.newPassword, {
    error: "Nowe hasło musi różnić się od obecnego.",
    path: ["newPassword"],
  });
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
