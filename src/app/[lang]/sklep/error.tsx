"use client";

import { RouteError } from "@/components/shared/route-error";

export default function ShopError(props: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <RouteError
      {...props}
      title="Nie udało się wczytać sklepu"
      description="Lista produktów jest chwilowo niedostępna. Spróbuj ponownie za moment."
      backHref="/"
    />
  );
}
