"use client";

import { RouteError } from "@/components/shared/route-error";

export default function AccountOrderError(props: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <RouteError
      {...props}
      title="Nie udało się wczytać zamówienia"
      description="Spróbuj ponownie albo wróć do listy zamówień."
      backHref="/konto/zamowienia"
      backLabel="Lista zamówień"
    />
  );
}
