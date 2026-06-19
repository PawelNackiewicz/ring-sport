import type { Metadata } from "next";

import { Header } from "@/components/sections/header";
import { Footer } from "@/components/sections/footer";
import { Container } from "@/components/shared/container";
import { SectionHeading } from "@/components/shared/section-heading";
import { ShopBrowser } from "@/components/shop/shop-browser";

export const metadata: Metadata = {
  title: "Sklep — Ring-Sport",
  description:
    "Pełna oferta Ring-Sport: worki bokserskie, rękawice i ochraniacze, maty, wyposażenie sal, ringi bokserskie i klatki MMA. Filtruj po kategorii i sortuj po cenie.",
};

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { category } = await searchParams;
  const initialCategory = typeof category === "string" ? category : undefined;

  return (
    <>
      <Header />
      <main className="flex-1">
        <section className="border-b border-border bg-card/30 py-12 sm:py-16">
          <Container>
            <SectionHeading
              kicker="Sklep"
              title="Cała oferta Ring-Sport"
              description="Sprzęt treningowy, wyposażenie sal oraz ringi i klatki MMA produkowane w Krasiejowie. Filtruj po kategorii i sortuj po cenie."
            />
          </Container>
        </section>

        <section className="py-12 sm:py-16">
          <Container>
            <ShopBrowser initialCategory={initialCategory} />
          </Container>
        </section>
      </main>
      <Footer />
    </>
  );
}
