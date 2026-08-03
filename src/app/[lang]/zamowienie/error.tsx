"use client";

import { RouteError } from "@/components/shared/route-error";

export default function CheckoutError(props: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <RouteError
      {...props}
      title="Nie udało się wczytać zamówienia"
      description="Twój koszyk jest bezpieczny. Spróbuj ponownie za moment."
      backHref="/koszyk"
      backLabel="Wróć do koszyka"
    />
  );
}
