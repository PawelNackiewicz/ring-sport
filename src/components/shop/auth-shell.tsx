import { Container } from "@/components/shared/container";
import { Logo } from "@/components/shared/logo";
import { LocaleLink as Link } from "@/components/shared/locale-link";

/**
 * Narrow, centred frame shared by every auth screen (login, register, password
 * reset), so the whole flow reads as one thing.
 */
export function AuthShell({
  title,
  description,
  children,
  footer,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  return (
    <Container className="flex flex-1 items-center justify-center py-14 sm:py-20">
      <div className="flex w-full max-w-105 flex-col gap-8">
        <div className="flex flex-col items-center gap-6 text-center">
          <Link href="/" aria-label="Ring-Sport — strona główna">
            <Logo />
          </Link>
          <div className="flex flex-col gap-2">
            <h1 className="font-display text-2xl font-bold uppercase tracking-tight">
              {title}
            </h1>
            {description ? (
              <p className="text-sm leading-relaxed text-muted-foreground">
                {description}
              </p>
            ) : null}
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card/40 p-6">
          {children}
        </div>

        {footer ? (
          <div className="text-center text-sm text-muted-foreground">{footer}</div>
        ) : null}
      </div>
    </Container>
  );
}
