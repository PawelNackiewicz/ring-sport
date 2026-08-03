"use client";

/* -------------------------------------------------------------------------- */
/*  Checkout                                                                  */
/*                                                                            */
/*  Guest checkout is supported: an account is optional, the e-mail on the     */
/*  form is what identifies the order. Validation uses the same zod schema the */
/*  API enforces, so the two can never drift apart.                            */
/*                                                                            */
/*  Payment is MOCK — no gateway is contacted. `card` marks the order paid,    */
/*  `transfer` and `cod` leave it pending.                                     */
/* -------------------------------------------------------------------------- */

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CreditCard, Landmark, Lock, Truck } from "lucide-react";

import { LocaleLink as Link } from "@/components/shared/locale-link";
import { FormError, FormField } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { useCart } from "@/lib/cart/context";
import type { Order, PaymentMethod, PublicUser } from "@/lib/db/types";
import { api } from "@/lib/shop/api-client";
import { applyApiError } from "@/lib/shop/form";
import { formatPrice } from "@/lib/shop/money";
import { useLocaleHref } from "@/lib/i18n/use-locale";
import {
  checkoutFormSchema,
  toCreateOrderInput,
  type CheckoutFormInput,
  type CheckoutFormValues,
} from "@/lib/validation/orders";

const PAYMENT_OPTIONS: {
  value: PaymentMethod;
  label: string;
  description: string;
  icon: typeof CreditCard;
}[] = [
  {
    value: "card",
    label: "Karta płatnicza",
    description: "Płatność online — zamówienie zostaje od razu opłacone.",
    icon: CreditCard,
  },
  {
    value: "transfer",
    label: "Przelew tradycyjny",
    description: "Dane do przelewu otrzymasz po złożeniu zamówienia.",
    icon: Landmark,
  },
  {
    value: "cod",
    label: "Za pobraniem",
    description: "Płatność przy odbiorze przesyłki.",
    icon: Truck,
  },
];

export function CheckoutForm({ user }: { user: PublicUser | null }) {
  const router = useRouter();
  const localeHref = useLocaleHref();
  const { cart, loading, refresh } = useCart();
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    control,
    formState: { errors, isSubmitting },
  } = useForm<CheckoutFormInput, unknown, CheckoutFormValues>({
    resolver: zodResolver(checkoutFormSchema),
    defaultValues: {
      customer: {
        firstName: user?.firstName ?? "",
        lastName: user?.lastName ?? "",
        email: user?.email ?? "",
        phone: user?.phone ?? "",
        company: "",
      },
      shippingAddress: { street: "", postalCode: "", city: "", country: "Polska" },
      billingAddress: { street: "", postalCode: "", city: "", country: "Polska" },
      billingSameAsShipping: true,
      paymentMethod: "card",
      notes: "",
    },
  });

  // `useWatch` returns values rather than a function, so the React Compiler can
  // still memoize this component (plain `watch()` opts it out).
  const billingSameAsShipping = useWatch({ control, name: "billingSameAsShipping" });
  const paymentMethod = useWatch({ control, name: "paymentMethod" });

  // A placed order empties the cart, which would otherwise trip the
  // "nothing to pay for" redirect below and bounce the customer off their own
  // confirmation page. Once checkout has succeeded, that guard is switched off.
  const [placed, setPlaced] = useState(false);

  const isEmpty = !placed && !loading && cart.items.length === 0;

  // Nothing to pay for — send the customer back to the cart.
  useEffect(() => {
    if (isEmpty) router.replace(localeHref("/koszyk"));
  }, [isEmpty, router, localeHref]);

  const onSubmit = handleSubmit(
    async (values) => {
      setFormError(null);
      try {
        const { data } = await api.post<Order>(
          "/api/orders",
          toCreateOrderInput(values),
        );
        setPlaced(true);
        // The server emptied the cart; sync so the header badge follows.
        await refresh();
        router.push(localeHref(`/zamowienie/potwierdzenie/${data.id}`));
      } catch (caught) {
        setFormError(applyApiError(caught, setError));
        // A stock conflict changes the cart — pull the corrected version in.
        await refresh();
      }
    },
    // Without this, a validation error on a field that is currently hidden
    // (the billing fieldset) would reject the submit with nothing on screen.
    () => {
      setFormError(
        "Nie wszystkie wymagane pola są poprawnie wypełnione — sprawdź zaznaczone pola powyżej.",
      );
    },
  );

  if (loading) return <CheckoutSkeleton />;
  if (isEmpty) return null;

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="grid gap-8 lg:grid-cols-[1.5fr_1fr] lg:items-start"
    >
      <div className="flex flex-col gap-8">
        <FormError message={formError} />

        {/* Contact */}
        <fieldset className="flex flex-col gap-4">
          <legend className="mb-2 font-display text-lg font-semibold uppercase tracking-tight">
            Dane kontaktowe
          </legend>

          {!user ? (
            <p className="rounded-md border border-border bg-card/40 px-3 py-2 text-sm text-muted-foreground">
              Zamawiasz jako gość.{" "}
              <Link
                href="/logowanie?redirect=/zamowienie"
                className="font-medium text-foreground underline underline-offset-4"
              >
                Zaloguj się
              </Link>
              , aby zamówienie trafiło do historii Twojego konta.
            </p>
          ) : null}

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              id="customer-firstName"
              label="Imię"
              required
              error={errors.customer?.firstName?.message}
            >
              {(field) => (
                <Input {...field} {...register("customer.firstName")} autoComplete="given-name" />
              )}
            </FormField>

            <FormField
              id="customer-lastName"
              label="Nazwisko"
              required
              error={errors.customer?.lastName?.message}
            >
              {(field) => (
                <Input {...field} {...register("customer.lastName")} autoComplete="family-name" />
              )}
            </FormField>

            <FormField
              id="customer-email"
              label="E-mail"
              required
              error={errors.customer?.email?.message}
            >
              {(field) => (
                <Input
                  {...field}
                  {...register("customer.email")}
                  type="email"
                  autoComplete="email"
                />
              )}
            </FormField>

            <FormField
              id="customer-phone"
              label="Telefon"
              required
              error={errors.customer?.phone?.message}
            >
              {(field) => (
                <Input {...field} {...register("customer.phone")} type="tel" autoComplete="tel" />
              )}
            </FormField>

            <FormField
              id="customer-company"
              label="Firma / klub"
              error={errors.customer?.company?.message}
              className="sm:col-span-2"
            >
              {(field) => (
                <Input
                  {...field}
                  {...register("customer.company")}
                  autoComplete="organization"
                />
              )}
            </FormField>
          </div>
        </fieldset>

        {/* Shipping address */}
        <fieldset className="flex flex-col gap-4">
          <legend className="mb-2 font-display text-lg font-semibold uppercase tracking-tight">
            Adres dostawy
          </legend>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              id="shipping-street"
              label="Ulica i numer"
              required
              error={errors.shippingAddress?.street?.message}
              className="sm:col-span-2"
            >
              {(field) => (
                <Input
                  {...field}
                  {...register("shippingAddress.street")}
                  autoComplete="street-address"
                />
              )}
            </FormField>

            <FormField
              id="shipping-postalCode"
              label="Kod pocztowy"
              required
              error={errors.shippingAddress?.postalCode?.message}
            >
              {(field) => (
                <Input
                  {...field}
                  {...register("shippingAddress.postalCode")}
                  placeholder="00-000"
                  autoComplete="postal-code"
                />
              )}
            </FormField>

            <FormField
              id="shipping-city"
              label="Miejscowość"
              required
              error={errors.shippingAddress?.city?.message}
            >
              {(field) => (
                <Input
                  {...field}
                  {...register("shippingAddress.city")}
                  autoComplete="address-level2"
                />
              )}
            </FormField>

            <FormField
              id="shipping-country"
              label="Kraj"
              required
              error={errors.shippingAddress?.country?.message}
            >
              {(field) => (
                <Input
                  {...field}
                  {...register("shippingAddress.country")}
                  autoComplete="country-name"
                />
              )}
            </FormField>
          </div>

          <label className="flex cursor-pointer items-center gap-2 text-sm">
            <input
              type="checkbox"
              {...register("billingSameAsShipping")}
              className="size-4 accent-primary"
            />
            Adres do faktury taki sam jak adres dostawy
          </label>
        </fieldset>

        {/* Billing address */}
        {!billingSameAsShipping ? (
          <fieldset className="flex flex-col gap-4">
            <legend className="mb-2 font-display text-lg font-semibold uppercase tracking-tight">
              Adres do faktury
            </legend>

            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                id="billing-street"
                label="Ulica i numer"
                required
                error={errors.billingAddress?.street?.message}
                className="sm:col-span-2"
              >
                {(field) => <Input {...field} {...register("billingAddress.street")} />}
              </FormField>

              <FormField
                id="billing-postalCode"
                label="Kod pocztowy"
                required
                error={errors.billingAddress?.postalCode?.message}
              >
                {(field) => (
                  <Input
                    {...field}
                    {...register("billingAddress.postalCode")}
                    placeholder="00-000"
                  />
                )}
              </FormField>

              <FormField
                id="billing-city"
                label="Miejscowość"
                required
                error={errors.billingAddress?.city?.message}
              >
                {(field) => <Input {...field} {...register("billingAddress.city")} />}
              </FormField>

              <FormField
                id="billing-country"
                label="Kraj"
                required
                error={errors.billingAddress?.country?.message}
              >
                {(field) => <Input {...field} {...register("billingAddress.country")} />}
              </FormField>
            </div>
          </fieldset>
        ) : null}

        {/* Payment */}
        <fieldset className="flex flex-col gap-3">
          <legend className="mb-2 font-display text-lg font-semibold uppercase tracking-tight">
            Metoda płatności
          </legend>

          <div className="flex flex-col gap-2">
            {PAYMENT_OPTIONS.map((option) => {
              const Icon = option.icon;
              const active = paymentMethod === option.value;
              return (
                <label
                  key={option.value}
                  className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors ${
                    active
                      ? "border-primary bg-primary/[0.04]"
                      : "border-border hover:border-primary/40"
                  }`}
                >
                  <input
                    type="radio"
                    value={option.value}
                    {...register("paymentMethod")}
                    className="mt-1 size-4 accent-primary"
                  />
                  <Icon className="mt-0.5 size-5 shrink-0 text-primary" />
                  <span className="flex flex-col gap-0.5">
                    <span className="text-sm font-medium">{option.label}</span>
                    <span className="text-xs text-muted-foreground">
                      {option.description}
                    </span>
                  </span>
                </label>
              );
            })}
          </div>
          {errors.paymentMethod ? (
            <p role="alert" className="text-xs font-medium text-destructive">
              {errors.paymentMethod.message}
            </p>
          ) : null}

          <p className="flex items-center gap-2 text-xs text-muted-foreground">
            <Lock className="size-3.5" />
            Prototyp: płatność jest symulowana, żadna transakcja nie jest
            realizowana.
          </p>
        </fieldset>

        <FormField id="order-notes" label="Uwagi do zamówienia" error={errors.notes?.message}>
          {(field) => <Textarea {...field} {...register("notes")} rows={3} />}
        </FormField>
      </div>

      {/* Summary */}
      <aside className="flex flex-col gap-4 rounded-xl border border-border bg-card/40 p-6 lg:sticky lg:top-24">
        <h2 className="font-display text-lg font-semibold uppercase tracking-tight">
          Twoje zamówienie
        </h2>

        <ul className="flex flex-col gap-3">
          {cart.items.map((item) => (
            <li key={item.id} className="flex justify-between gap-3 text-sm">
              <span className="min-w-0">
                <span className="block truncate font-medium">{item.name}</span>
                <span className="text-xs text-muted-foreground">
                  {item.quantity} × {formatPrice(item.unitPrice)}
                </span>
              </span>
              <span className="shrink-0 font-medium">
                {formatPrice(item.lineTotal)}
              </span>
            </li>
          ))}
        </ul>

        <dl className="flex flex-col gap-2 border-t border-border pt-4 text-sm">
          <div className="flex justify-between gap-3">
            <dt className="text-muted-foreground">Produkty</dt>
            <dd>{formatPrice(cart.summary.subtotal)}</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-muted-foreground">Dostawa</dt>
            <dd>
              {cart.summary.shippingCost === 0
                ? "gratis"
                : formatPrice(cart.summary.shippingCost)}
            </dd>
          </div>
        </dl>

        <div className="flex items-baseline justify-between gap-3 border-t border-border pt-4">
          <span className="font-medium">Razem</span>
          <span className="font-display text-2xl font-bold">
            {formatPrice(cart.summary.total)}
          </span>
        </div>

        {cart.summary.hasEstimates ? (
          <p className="text-xs leading-relaxed text-muted-foreground">
            Zamówienie zawiera produkty wyceniane indywidualnie — kwota jest
            wstępna, ostateczną ofertę potwierdzimy po kontakcie.
          </p>
        ) : null}

        <Button type="submit" size="lg" disabled={isSubmitting} className="w-full">
          {isSubmitting ? "Składanie zamówienia…" : "Złóż zamówienie"}
        </Button>

        <Button asChild variant="outline" className="w-full">
          <Link href="/koszyk">Wróć do koszyka</Link>
        </Button>
      </aside>
    </form>
  );
}

function CheckoutSkeleton() {
  return (
    <div className="grid gap-8 lg:grid-cols-[1.5fr_1fr] lg:items-start">
      <div className="flex flex-col gap-6">
        <Skeleton className="h-7 w-48" />
        <div className="grid gap-4 sm:grid-cols-2">
          {Array.from({ length: 6 }, (_, index) => (
            <Skeleton key={index} className="h-16" />
          ))}
        </div>
        <Skeleton className="h-7 w-40" />
        <Skeleton className="h-40" />
      </div>
      <Skeleton className="h-96 rounded-xl" />
    </div>
  );
}
