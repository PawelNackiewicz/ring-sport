import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { Header } from "@/components/sections/header";
import { Footer } from "@/components/sections/footer";
import { LocaleLink as Link } from "@/components/shared/locale-link";
import { AuthShell } from "@/components/shop/auth-shell";
import { LoginForm } from "@/components/shop/login-form";
import { getSession } from "@/lib/auth/session";
import { asLocale, localeHref } from "@/lib/i18n/config";

export const metadata: Metadata = {
  title: "Logowanie — Ring-Sport",
  robots: { index: false },
};

export default async function LoginPage({
  params,
  searchParams,
}: {
  params: Promise<{ lang: string }>;
  searchParams: Promise<{ redirect?: string | string[] }>;
}) {
  const [{ lang }, query] = await Promise.all([params, searchParams]);

  const session = await getSession();
  if (session) redirect(localeHref(asLocale(lang), "/konto"));

  const redirectTo =
    typeof query.redirect === "string" ? query.redirect : undefined;

  return (
    <>
      <Header />
      <main className="flex flex-1 flex-col">
        <AuthShell
          title="Zaloguj się"
          description="Zaloguj się, aby zobaczyć historię zamówień i przyspieszyć składanie kolejnych."
          footer={
            <>
              Nie masz jeszcze konta?{" "}
              <Link
                href="/rejestracja"
                className="font-medium text-foreground underline underline-offset-4"
              >
                Załóż konto
              </Link>
            </>
          }
        >
          <LoginForm redirectTo={redirectTo} />
        </AuthShell>
      </main>
      <Footer />
    </>
  );
}
