import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { Header } from "@/components/sections/header";
import { Footer } from "@/components/sections/footer";
import { LocaleLink as Link } from "@/components/shared/locale-link";
import { AuthShell } from "@/components/shop/auth-shell";
import { RegisterForm } from "@/components/shop/register-form";
import { getSession } from "@/lib/auth/session";
import { asLocale, localeHref } from "@/lib/i18n/config";

export const metadata: Metadata = {
  title: "Rejestracja — Ring-Sport",
  robots: { index: false },
};

export default async function RegisterPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;

  const session = await getSession();
  if (session) redirect(localeHref(asLocale(lang), "/konto"));

  return (
    <>
      <Header />
      <main className="flex flex-1 flex-col">
        <AuthShell
          title="Załóż konto"
          description="Konto zapamiętuje Twoje dane i przechowuje historię zamówień."
          footer={
            <>
              Masz już konto?{" "}
              <Link
                href="/logowanie"
                className="font-medium text-foreground underline underline-offset-4"
              >
                Zaloguj się
              </Link>
            </>
          }
        >
          <RegisterForm />
        </AuthShell>
      </main>
      <Footer />
    </>
  );
}
