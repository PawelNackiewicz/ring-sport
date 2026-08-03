"use client";

/* -------------------------------------------------------------------------- */
/*  Password flows                                                            */
/*                                                                            */
/*  Forgot / reset / change. The forgot form always reports success — the API  */
/*  deliberately does not reveal whether an address is registered, and the UI  */
/*  must not undo that.                                                       */
/* -------------------------------------------------------------------------- */

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CircleCheck } from "lucide-react";

import { LocaleLink as Link } from "@/components/shared/locale-link";
import { FormError, FormField } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLocaleHref } from "@/lib/i18n/use-locale";
import { api } from "@/lib/shop/api-client";
import { applyApiError } from "@/lib/shop/form";
import {
  changePasswordSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  type ChangePasswordInput,
  type ForgotPasswordInput,
  type ResetPasswordInput,
} from "@/lib/validation/auth";

/** Dev-only fields the mock mailer echoes back so the flow is testable. */
type ForgotResponse = {
  message: string;
  devToken?: string;
  devResetUrl?: string;
};

export function ForgotPasswordForm() {
  const [formError, setFormError] = useState<string | null>(null);
  const [sent, setSent] = useState<ForgotResponse | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordInput>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    try {
      const { data } = await api.post<ForgotResponse>(
        "/api/auth/password/forgot",
        values,
      );
      setSent(data);
    } catch (caught) {
      setFormError(applyApiError(caught, setError));
    }
  });

  if (sent) {
    return (
      <div className="flex flex-col items-center gap-4 text-center">
        <CircleCheck className="size-9 text-primary" />
        <p className="text-sm leading-relaxed text-muted-foreground">
          {sent.message}
        </p>

        {sent.devResetUrl ? (
          <div className="w-full rounded-md border border-dashed border-border bg-background/60 p-3 text-left">
            <p className="mb-1 text-xs font-medium">
              Tryb deweloperski — w produkcji link trafia wyłącznie na e-mail:
            </p>
            <Link
              href={`/ustaw-nowe-haslo?token=${sent.devToken}`}
              className="break-all font-mono text-xs text-primary underline underline-offset-4"
            >
              {sent.devResetUrl}
            </Link>
          </div>
        ) : null}

        <Button asChild variant="outline">
          <Link href="/logowanie">Wróć do logowania</Link>
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
      <FormError message={formError} />

      <FormField id="forgot-email" label="E-mail" required error={errors.email?.message}>
        {(field) => (
          <Input
            {...field}
            {...register("email")}
            type="email"
            autoComplete="email"
            autoFocus
          />
        )}
      </FormField>

      <Button type="submit" size="lg" disabled={isSubmitting}>
        {isSubmitting ? "Wysyłanie…" : "Wyślij link do zmiany hasła"}
      </Button>
    </form>
  );
}

export function ResetPasswordForm({ token }: { token: string }) {
  const router = useRouter();
  const localeHref = useLocaleHref();
  const [formError, setFormError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordInput>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { token, password: "" },
  });

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    try {
      await api.post("/api/auth/password/reset", values);
      setDone(true);
    } catch (caught) {
      setFormError(applyApiError(caught, setError));
    }
  });

  if (done) {
    return (
      <div className="flex flex-col items-center gap-4 text-center">
        <CircleCheck className="size-9 text-primary" />
        <p className="text-sm leading-relaxed text-muted-foreground">
          Hasło zostało zmienione. Poprzedni link jest już nieaktywny, a
          pozostałe sesje zostały wylogowane.
        </p>
        <Button onClick={() => router.push(localeHref("/logowanie"))}>
          Zaloguj się
        </Button>
      </div>
    );
  }

  if (!token) {
    return (
      <div className="flex flex-col items-center gap-4 text-center">
        <p className="text-sm leading-relaxed text-muted-foreground">
          Brak tokenu w adresie. Otwórz link z wiadomości e-mail albo poproś o
          nowy.
        </p>
        <Button asChild variant="outline">
          <Link href="/przypomnij-haslo">Poproś o nowy link</Link>
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
      <FormError message={formError} />
      <input type="hidden" {...register("token")} />

      <FormField
        id="reset-password"
        label="Nowe hasło"
        required
        error={errors.password?.message}
        hint="Min. 8 znaków, co najmniej jedna litera i jedna cyfra."
      >
        {(field) => (
          <Input
            {...field}
            {...register("password")}
            type="password"
            autoComplete="new-password"
            autoFocus
          />
        )}
      </FormField>

      <Button type="submit" size="lg" disabled={isSubmitting}>
        {isSubmitting ? "Zapisywanie…" : "Ustaw nowe hasło"}
      </Button>
    </form>
  );
}

export function ChangePasswordForm() {
  const [formError, setFormError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ChangePasswordInput>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { currentPassword: "", newPassword: "" },
  });

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    setDone(false);
    try {
      await api.post("/api/auth/password/change", values);
      setDone(true);
      reset();
    } catch (caught) {
      setFormError(applyApiError(caught, setError));
    }
  });

  return (
    <form onSubmit={onSubmit} noValidate className="flex max-w-95 flex-col gap-4">
      <FormError message={formError} />

      {done ? (
        <p
          role="status"
          className="flex items-center gap-2 rounded-md border border-border bg-card/60 px-3 py-2 text-sm"
        >
          <CircleCheck className="size-4 text-primary" />
          Hasło zostało zmienione.
        </p>
      ) : null}

      <FormField
        id="change-current"
        label="Obecne hasło"
        required
        error={errors.currentPassword?.message}
      >
        {(field) => (
          <Input
            {...field}
            {...register("currentPassword")}
            type="password"
            autoComplete="current-password"
          />
        )}
      </FormField>

      <FormField
        id="change-new"
        label="Nowe hasło"
        required
        error={errors.newPassword?.message}
        hint="Min. 8 znaków, co najmniej jedna litera i jedna cyfra."
      >
        {(field) => (
          <Input
            {...field}
            {...register("newPassword")}
            type="password"
            autoComplete="new-password"
          />
        )}
      </FormField>

      <Button type="submit" disabled={isSubmitting} className="self-start">
        {isSubmitting ? "Zapisywanie…" : "Zmień hasło"}
      </Button>
    </form>
  );
}
