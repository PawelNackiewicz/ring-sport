"use client";

import { RouteError } from "@/components/shared/route-error";

export default function OrderConfirmationError(props: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <RouteError
      {...props}
      title="Nie udało się wczytać potwierdzenia"
      description="Zamówienie zostało zapisane. Spróbuj odświeżyć stronę."
      backHref="/sklep"
      backLabel="Wróć do sklepu"
    />
  );
}
