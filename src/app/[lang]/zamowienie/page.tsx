import type { Metadata } from "next";

import { Header } from "@/components/sections/header";
import { Footer } from "@/components/sections/footer";
import { Container } from "@/components/shared/container";
import { SectionHeading } from "@/components/shared/section-heading";
import { CheckoutForm } from "@/components/shop/checkout-form";
import { getSession } from "@/lib/auth/session";
import { toPublicUser } from "@/lib/db/types";

export const metadata: Metadata = {
  title: "Zamówienie — Ring-Sport",
  description: "Dane do wysyłki, metoda płatności i podsumowanie zamówienia.",
  robots: { index: false },
};

export default async function CheckoutPage() {
  // Checkout is open to guests; a session only pre-fills the contact fields
  // and attaches the order to the account.
  const session = await getSession();

  return (
    <>
      <Header />
      <main className="flex-1">
        <section className="border-b border-border bg-card/30 py-10 sm:py-12">
          <Container>
            <SectionHeading
              kicker="Zamówienie"
              title="Dane do wysyłki i płatność"
            />
          </Container>
        </section>

        <section className="py-10 sm:py-14">
          <Container>
            <CheckoutForm user={session ? toPublicUser(session.user) : null} />
          </Container>
        </section>
      </main>
      <Footer />
    </>
  );
}
