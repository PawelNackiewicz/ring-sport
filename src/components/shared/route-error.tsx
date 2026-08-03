"use client";

/* -------------------------------------------------------------------------- */
/*  Route error boundary body                                                 */
/*                                                                            */
/*  Shared by every `error.tsx` in the app, so a failed route always offers    */
/*  the same two ways out: retry, or go somewhere useful.                     */
/* -------------------------------------------------------------------------- */

import { useEffect } from "react";
import { RotateCcw, TriangleAlert } from "lucide-react";

import { LocaleLink as Link } from "@/components/shared/locale-link";
import { Container } from "@/components/shared/container";
import { Button } from "@/components/ui/button";

export function RouteError({
  error,
  reset,
  title = "Coś poszło nie tak",
  description = "Nie udało się wczytać tej strony. Spróbuj ponownie za chwilę.",
  backHref = "/",
  backLabel = "Strona główna",
}: {
  error: Error & { digest?: string };
  reset: () => void;
  title?: string;
  description?: string;
  backHref?: string;
  backLabel?: string;
}) {
  useEffect(() => {
    // The digest is the only handle on the server-side stack in production.
    console.error("Route error:", error);
  }, [error]);

  return (
    <Container className="flex flex-1 flex-col items-center justify-center gap-5 py-24 text-center">
      <span className="grid size-14 place-items-center rounded-full border border-border bg-card">
        <TriangleAlert className="size-6 text-primary" />
      </span>

      <div className="flex flex-col gap-2">
        <h1 className="font-display text-2xl font-bold uppercase tracking-tight">
          {title}
        </h1>
        <p className="max-w-105 text-sm leading-relaxed text-muted-foreground">
          {description}
        </p>
        {error.digest ? (
          <p className="font-mono text-xs text-muted-foreground/70">
            ID błędu: {error.digest}
          </p>
        ) : null}
      </div>

      <div className="flex flex-wrap justify-center gap-3">
        <Button onClick={reset}>
          <RotateCcw className="size-4" />
          Spróbuj ponownie
        </Button>
        <Button asChild variant="outline">
          <Link href={backHref}>{backLabel}</Link>
        </Button>
      </div>
    </Container>
  );
}
