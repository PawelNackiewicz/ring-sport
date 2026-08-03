"use client";

import { RouteError } from "@/components/shared/route-error";

export default function AccountOrdersError(props: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <RouteError
      {...props}
      title="Nie udało się wczytać zamówień"
      description="Historia zamówień jest chwilowo niedostępna. Spróbuj ponownie."
      backHref="/konto"
      backLabel="Wróć do konta"
    />
  );
}
