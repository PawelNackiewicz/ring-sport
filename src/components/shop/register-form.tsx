"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { FormError, FormField } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCart } from "@/lib/cart/context";
import { useLocaleHref } from "@/lib/i18n/use-locale";
import { api } from "@/lib/shop/api-client";
import { applyApiError } from "@/lib/shop/form";
import { registerSchema, type RegisterInput } from "@/lib/validation/auth";

export function RegisterForm() {
  const router = useRouter();
  const localeHref = useLocaleHref();
  const { refresh } = useCart();
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      email: "",
      password: "",
      firstName: "",
      lastName: "",
      phone: "",
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    try {
      // An empty optional field must not be sent as "" — it would fail the
      // phone format check on the server.
      await api.post("/api/auth/register", {
        ...values,
        phone: values.phone?.trim() ? values.phone : undefined,
      });
      // Registering adopts whatever the visitor had in their guest cart.
      await refresh();
      router.push(localeHref("/konto"));
      router.refresh();
    } catch (caught) {
      setFormError(applyApiError(caught, setError));
    }
  });

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
      <FormError message={formError} />

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField
          id="register-firstName"
          label="Imię"
          required
          error={errors.firstName?.message}
        >
          {(field) => (
            <Input {...field} {...register("firstName")} autoComplete="given-name" autoFocus />
          )}
        </FormField>

        <FormField
          id="register-lastName"
          label="Nazwisko"
          required
          error={errors.lastName?.message}
        >
          {(field) => (
            <Input {...field} {...register("lastName")} autoComplete="family-name" />
          )}
        </FormField>
      </div>

      <FormField id="register-email" label="E-mail" required error={errors.email?.message}>
        {(field) => (
          <Input {...field} {...register("email")} type="email" autoComplete="email" />
        )}
      </FormField>

      <FormField id="register-phone" label="Telefon" error={errors.phone?.message}>
        {(field) => (
          <Input {...field} {...register("phone")} type="tel" autoComplete="tel" />
        )}
      </FormField>

      <FormField
        id="register-password"
        label="Hasło"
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
          />
        )}
      </FormField>

      <Button type="submit" size="lg" disabled={isSubmitting}>
        {isSubmitting ? "Zakładanie konta…" : "Załóż konto"}
      </Button>
    </form>
  );
}
