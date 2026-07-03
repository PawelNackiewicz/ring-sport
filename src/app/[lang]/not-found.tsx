import { LocaleLink } from "@/components/shared/locale-link";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/shared/container";

export default function NotFound() {
  return (
    <main className="flex flex-1 items-center">
      <Container className="flex flex-col items-center gap-6 py-24 text-center">
        <p className="font-display text-6xl font-bold text-primary">404</p>
        <h1 className="font-display text-2xl font-bold uppercase tracking-tight">
          Strona nie została znaleziona
        </h1>
        <p className="max-w-md text-muted-foreground">
          Podany adres nie istnieje lub został przeniesiony.
        </p>
        <Button asChild size="lg">
          <LocaleLink href="/">Wróć na stronę główną</LocaleLink>
        </Button>
      </Container>
    </main>
  );
}
