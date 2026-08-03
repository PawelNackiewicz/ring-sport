"use client";

import { RouteError } from "@/components/shared/route-error";

export default function AccountError(props: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <RouteError
      {...props}
      title="Nie udało się wczytać konta"
      description="Spróbuj ponownie za moment."
      backHref="/"
      backLabel="Strona główna"
    />
  );
}
