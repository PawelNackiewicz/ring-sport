"use client";

/* -------------------------------------------------------------------------- */
/*  Quote request sheet                                                       */
/*                                                                            */
/*  The "Zapytaj o wycenę" path for individually priced equipment (rings,      */
/*  cages) and for B2B enquiries. Posts to /api/quotes using the same zod      */
/*  schema the endpoint validates against.                                     */
/* -------------------------------------------------------------------------- */

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CircleCheck, Send } from "lucide-react";

import { FormError, FormField } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { QUOTE_TYPES } from "@/lib/db/types";
import { api } from "@/lib/shop/api-client";
import { applyApiError } from "@/lib/shop/form";
import { company } from "@/lib/site-data";
import {
  createQuoteSchema,
  QUOTE_TYPE_LABELS,
  type CreateQuoteInput,
} from "@/lib/validation/quotes";

export function QuoteSheet({
  trigger,
  productId,
  productName,
  defaultType = "ring",
}: {
  trigger: React.ReactNode;
  productId?: string;
  productName?: string;
  defaultType?: CreateQuoteInput["type"];
}) {
  const [open, setOpen] = useState(false);
  const [sent, setSent] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CreateQuoteInput>({
    resolver: zodResolver(createQuoteSchema),
    defaultValues: {
      name: "",
      company: "",
      email: "",
      phone: "",
      message: productName ? `Dzień dobry, proszę o wycenę: ${productName}. ` : "",
      type: defaultType,
      productId,
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    try {
      await api.post("/api/quotes", values);
      setSent(true);
      reset();
    } catch (caught) {
      setFormError(applyApiError(caught, setError));
    }
  });

  const handleOpenChange = (next: boolean) => {
    setOpen(next);
    // Reset the confirmation so re-opening shows the form again.
    if (!next) setSent(false);
  };

  return (
    <Sheet open={open} onOpenChange={handleOpenChange}>
      <SheetTrigger asChild>{trigger}</SheetTrigger>
      <SheetContent side="right" className="w-full max-w-md gap-0 sm:max-w-md">
        <SheetHeader>
          <SheetTitle className="font-display text-lg uppercase tracking-tight">
            Zapytaj o wycenę
          </SheetTitle>
          <SheetDescription>
            {productName
              ? `Wycena dotyczy: ${productName}.`
              : "Opisz projekt — przygotujemy wycenę i odezwiemy się na podany kontakt."}
          </SheetDescription>
        </SheetHeader>

        {sent ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
            <CircleCheck className="size-10 text-primary" />
            <p className="font-display text-lg font-semibold uppercase tracking-tight">
              Zapytanie wysłane
            </p>
            <p className="max-w-65 text-sm leading-relaxed text-muted-foreground">
              Dziękujemy. Odezwiemy się z wyceną na podany adres e-mail lub
              telefon.
            </p>
            <Button variant="outline" onClick={() => handleOpenChange(false)}>
              Zamknij
            </Button>
          </div>
        ) : (
          <form
            onSubmit={onSubmit}
            noValidate
            className="flex flex-1 flex-col gap-4 overflow-y-auto px-6 pb-6"
          >
            <FormError message={formError} />

            <FormField id="quote-name" label="Imię i nazwisko" required error={errors.name?.message}>
              {(field) => (
                <Input {...field} {...register("name")} autoComplete="name" />
              )}
            </FormField>

            <FormField id="quote-company" label="Firma / klub" error={errors.company?.message}>
              {(field) => (
                <Input
                  {...field}
                  {...register("company")}
                  autoComplete="organization"
                />
              )}
            </FormField>

            <FormField id="quote-email" label="E-mail" required error={errors.email?.message}>
              {(field) => (
                <Input
                  {...field}
                  {...register("email")}
                  type="email"
                  autoComplete="email"
                  inputMode="email"
                />
              )}
            </FormField>

            <FormField id="quote-phone" label="Telefon" required error={errors.phone?.message}>
              {(field) => (
                <Input
                  {...field}
                  {...register("phone")}
                  type="tel"
                  autoComplete="tel"
                  inputMode="tel"
                />
              )}
            </FormField>

            <FormField id="quote-type" label="Rodzaj zapytania" required error={errors.type?.message}>
              {(field) => (
                <Select {...field} {...register("type")}>
                  {QUOTE_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {QUOTE_TYPE_LABELS[type]}
                    </option>
                  ))}
                </Select>
              )}
            </FormField>

            <FormField
              id="quote-message"
              label="Wiadomość"
              required
              error={errors.message?.message}
              hint="Napisz, czego dotyczy projekt: wymiary, miejsce montażu, planowany termin."
            >
              {(field) => (
                <Textarea {...field} {...register("message")} rows={5} />
              )}
            </FormField>

            <input type="hidden" {...register("productId")} />

            <Button type="submit" size="lg" disabled={isSubmitting} className="mt-2">
              <Send className="size-4" />
              {isSubmitting ? "Wysyłanie…" : "Wyślij zapytanie"}
            </Button>

            <p className="text-xs leading-relaxed text-muted-foreground">
              Wolisz porozmawiać? Zadzwoń:{" "}
              <a href={company.phoneHref} className="font-medium text-foreground">
                {company.phone}
              </a>
            </p>
          </form>
        )}
      </SheetContent>
    </Sheet>
  );
}
