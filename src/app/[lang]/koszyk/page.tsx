import type { Metadata } from "next";

import { Header } from "@/components/sections/header";
import { Footer } from "@/components/sections/footer";
import { Container } from "@/components/shared/container";
import { SectionHeading } from "@/components/shared/section-heading";
import { CartContents } from "@/components/shop/cart-contents";

export const metadata: Metadata = {
  title: "Koszyk — Ring-Sport",
  description: "Podsumowanie koszyka i przejście do zamówienia.",
  robots: { index: false },
};

export default function CartPage() {
  return (
    <>
      <Header />
      <main className="flex-1">
        <section className="border-b border-border bg-card/30 py-10 sm:py-12">
          <Container>
            <SectionHeading kicker="Koszyk" title="Twoje zamówienie" />
          </Container>
        </section>

        <section className="py-10 sm:py-14">
          <Container>
            {/* The cart lives behind a cookie, so it is fetched client-side by
                the shared CartProvider rather than rendered on the server. */}
            <CartContents />
          </Container>
        </section>
      </main>
      <Footer />
    </>
  );
}
