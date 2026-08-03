"use client";

import { RouteError } from "@/components/shared/route-error";

export default function ProductError(props: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <RouteError
      {...props}
      title="Nie udało się wczytać produktu"
      description="Ta karta produktu jest chwilowo niedostępna. Spróbuj ponownie albo wróć do sklepu."
      backHref="/sklep"
      backLabel="Wróć do sklepu"
    />
  );
}
