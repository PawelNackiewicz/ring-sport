"use client";

import { RouteError } from "@/components/shared/route-error";

export default function ResetPasswordError(props: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <RouteError
      {...props}
      title="Nie udało się wczytać strony"
      description="Spróbuj ponownie albo poproś o nowy link."
      backHref="/przypomnij-haslo"
      backLabel="Poproś o nowy link"
    />
  );
}
