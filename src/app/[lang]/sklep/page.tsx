import type { Metadata } from "next";

import { Header } from "@/components/sections/header";
import { Footer } from "@/components/sections/footer";
import { Container } from "@/components/shared/container";
import { SectionHeading } from "@/components/shared/section-heading";
import { ProductCard } from "@/components/shop/product-card";
import { ShopFilters } from "@/components/shop/shop-filters";
import { ShopPagination } from "@/components/shop/shop-pagination";
import { categoriesRepo, productsRepo } from "@/lib/db/repositories/products";
import { plural } from "@/lib/shop/product-display";
import { patchShopParams, shopHref } from "@/lib/shop/shop-url";
import { parseProductQueryLoose } from "@/lib/validation/catalog";

export const metadata: Metadata = {
  title: "Sklep — Ring-Sport",
  description:
    "Pełna oferta Ring-Sport: worki bokserskie, rękawice i ochraniacze, maty, wyposażenie sal, ringi bokserskie i klatki MMA. Filtruj po kategorii, cenie i dostępności.",
};

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const resolved = await searchParams;

  // Rebuild a URLSearchParams so the page and the API parse filters identically.
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(resolved)) {
    if (typeof value === "string") params.set(key, value);
    else if (Array.isArray(value) && value[0] !== undefined) params.set(key, value[0]);
  }

  // Loose parse: a hand-edited URL falls back to defaults instead of erroring.
  const query = parseProductQueryLoose(params);

  const [result, categories] = await Promise.all([
    productsRepo.search(query),
    categoriesRepo.list(),
  ]);

  const totalLabel = `Znaleziono ${result.total} ${plural(
    result.total,
    "produkt",
    "produkty",
    "produktów",
  )}`;

  const hrefForPage = (page: number) =>
    shopHref(patchShopParams(params, { page: page <= 1 ? null : String(page) }));

  return (
    <>
      <Header />
      <main className="flex-1">
        <section className="border-b border-border bg-card/30 py-12 sm:py-16">
          <Container>
            <SectionHeading
              kicker="Sklep"
              title="Cała oferta Ring-Sport"
              description="Sprzęt treningowy, wyposażenie sal oraz ringi i klatki MMA produkowane w Krasiejowie. Filtruj po kategorii, cenie i dostępności."
            />
          </Container>
        </section>

        <section className="py-12 sm:py-16">
          <Container className="flex flex-col gap-8">
            <ShopFilters categories={categories} totalLabel={totalLabel} />

            {result.items.length === 0 ? (
              <div className="grid place-items-center gap-2 rounded-xl border border-dashed border-border py-20 text-center">
                <p className="font-display text-lg font-semibold uppercase tracking-tight">
                  Brak produktów
                </p>
                <p className="max-w-80 text-sm text-muted-foreground">
                  Żaden produkt nie pasuje do wybranych filtrów. Spróbuj je
                  poluzować albo wyczyścić.
                </p>
              </div>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {result.items.map((product, index) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    eager={index < 3}
                  />
                ))}
              </div>
            )}

            <ShopPagination
              page={result.page}
              totalPages={result.totalPages}
              hrefFor={hrefForPage}
            />
          </Container>
        </section>
      </main>
      <Footer />
    </>
  );
}
