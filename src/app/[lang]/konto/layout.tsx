import { redirect } from "next/navigation";

import { Header } from "@/components/sections/header";
import { Footer } from "@/components/sections/footer";
import { Container } from "@/components/shared/container";
import { AccountNav } from "@/components/shop/account-nav";
import { LogoutButton } from "@/components/shop/logout-button";
import { getSession } from "@/lib/auth/session";
import { asLocale, localeHref } from "@/lib/i18n/config";

/**
 * The account area is gated twice on purpose: `proxy.ts` redirects anyone
 * without a session cookie before the route renders, and this layout re-checks
 * the session for real (the proxy only sees that a cookie exists, not whether
 * it is still valid).
 */
export default async function AccountLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;

  const session = await getSession();
  if (!session) {
    redirect(localeHref(asLocale(lang), "/logowanie?redirect=/konto"));
  }

  const { user } = session;

  return (
    <>
      <Header />
      <main className="flex-1">
        <section className="border-b border-border bg-card/30 py-10 sm:py-12">
          <Container className="flex flex-col gap-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="flex flex-col gap-2">
                <p className="kicker text-muted-foreground">Moje konto</p>
                <h1 className="font-display text-3xl font-bold uppercase leading-none tracking-tight">
                  {user.firstName} {user.lastName}
                </h1>
                <p className="text-sm text-muted-foreground">{user.email}</p>
              </div>
              <LogoutButton />
            </div>

            <AccountNav />
          </Container>
        </section>

        <section className="py-10 sm:py-14">
          <Container>{children}</Container>
        </section>
      </main>
      <Footer />
    </>
  );
}
