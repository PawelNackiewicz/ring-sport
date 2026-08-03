"use client";

import { RouteError } from "@/components/shared/route-error";

export default function CartError(props: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <RouteError
      {...props}
      title="Nie udało się wczytać koszyka"
      description="Spróbuj ponownie za moment albo wróć do sklepu."
      backHref="/sklep"
      backLabel="Wróć do sklepu"
    />
  );
}
