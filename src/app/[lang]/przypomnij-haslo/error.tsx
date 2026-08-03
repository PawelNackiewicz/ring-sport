"use client";

import { RouteError } from "@/components/shared/route-error";

export default function ForgotPasswordError(props: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <RouteError
      {...props}
      title="Nie udało się wczytać strony"
      description="Spróbuj ponownie za moment."
      backHref="/logowanie"
      backLabel="Wróć do logowania"
    />
  );
}
