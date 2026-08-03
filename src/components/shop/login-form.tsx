"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { LocaleLink as Link } from "@/components/shared/locale-link";
import { FormError, FormField } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCart } from "@/lib/cart/context";
import { useLocaleHref } from "@/lib/i18n/use-locale";
import { api } from "@/lib/shop/api-client";
import { applyApiError } from "@/lib/shop/form";
import { loginSchema, type LoginInput } from "@/lib/validation/auth";

/** Only same-origin paths are honoured, so `?redirect=` cannot bounce off-site. */
function safeRedirect(target: string | undefined): string {
  if (!target || !target.startsWith("/") || target.startsWith("//")) {
    return "/konto";
  }
  return target;
}

export function LoginForm({ redirectTo }: { redirectTo?: string }) {
  const router = useRouter();
  const localeHref = useLocaleHref();
  const { refresh } = useCart();
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    try {
      await api.post("/api/auth/login", values);
      // Logging in merges the guest cart server-side — pull the result in so
      // the header badge reflects it straight away.
      await refresh();
      router.push(localeHref(safeRedirect(redirectTo)));
      router.refresh();
    } catch (caught) {
      setFormError(applyApiError(caught, setError));
    }
  });

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
      <FormError message={formError} />

      <FormField id="login-email" label="E-mail" required error={errors.email?.message}>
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

      <FormField id="login-password" label="Hasło" required error={errors.password?.message}>
        {(field) => (
          <Input
            {...field}
            {...register("password")}
            type="password"
            autoComplete="current-password"
          />
        )}
      </FormField>

      <Button type="submit" size="lg" disabled={isSubmitting}>
        {isSubmitting ? "Logowanie…" : "Zaloguj się"}
      </Button>

      <Link
        href="/przypomnij-haslo"
        className="self-center text-sm text-muted-foreground underline underline-offset-4 transition-colors hover:text-foreground"
      >
        Nie pamiętasz hasła?
      </Link>
    </form>
  );
}
