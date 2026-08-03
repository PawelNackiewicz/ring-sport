import type { Metadata } from "next";

import { Header } from "@/components/sections/header";
import { Footer } from "@/components/sections/footer";
import { LocaleLink as Link } from "@/components/shared/locale-link";
import { AuthShell } from "@/components/shop/auth-shell";
import { ForgotPasswordForm } from "@/components/shop/password-forms";

export const metadata: Metadata = {
  title: "Przypomnij hasło — Ring-Sport",
  robots: { index: false },
};

export default function ForgotPasswordPage() {
  return (
    <>
      <Header />
      <main className="flex flex-1 flex-col">
        <AuthShell
          title="Przypomnij hasło"
          description="Podaj adres e-mail powiązany z kontem — wyślemy link do ustawienia nowego hasła."
          footer={
            <Link
              href="/logowanie"
              className="font-medium text-foreground underline underline-offset-4"
            >
              Wróć do logowania
            </Link>
          }
        >
          <ForgotPasswordForm />
        </AuthShell>
      </main>
      <Footer />
    </>
  );
}
