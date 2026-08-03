import type { Metadata } from "next";

import { Header } from "@/components/sections/header";
import { Footer } from "@/components/sections/footer";
import { LocaleLink as Link } from "@/components/shared/locale-link";
import { AuthShell } from "@/components/shop/auth-shell";
import { ResetPasswordForm } from "@/components/shop/password-forms";

export const metadata: Metadata = {
  title: "Ustaw nowe hasło — Ring-Sport",
  robots: { index: false },
};

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string | string[] }>;
}) {
  const query = await searchParams;
  const token = typeof query.token === "string" ? query.token : "";

  return (
    <>
      <Header />
      <main className="flex flex-1 flex-col">
        <AuthShell
          title="Ustaw nowe hasło"
          description="Link jest ważny 30 minut i można go użyć tylko raz."
          footer={
            <Link
              href="/logowanie"
              className="font-medium text-foreground underline underline-offset-4"
            >
              Wróć do logowania
            </Link>
          }
        >
          <ResetPasswordForm token={token} />
        </AuthShell>
      </main>
      <Footer />
    </>
  );
}
