import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLeft, Check, ChevronRight, Phone, X } from "lucide-react";

import { LocaleLink as Link } from "@/components/shared/locale-link";
import { Header } from "@/components/sections/header";
import { Footer } from "@/components/sections/footer";
import { Container } from "@/components/shared/container";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ProductGallery } from "@/components/shop/product-gallery";
import { ProductCard } from "@/components/shop/product-card";
import { formatPLN, priceLabel } from "@/lib/products/format";
import { products } from "@/lib/products/data";
import { getCategoryBySlug, getProductBySlug } from "@/lib/products/service";
import { company } from "@/lib/site-data";
import type { Product } from "@/lib/products/types";

// Prerender every product page at build time — the catalog is static.
export function generateStaticParams() {
  return products.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) return { title: "Produkt nie znaleziony — Ring-Sport" };
  return {
    title: `${product.name} — Ring-Sport`,
    description: product.shortDescription,
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) notFound();

  const category = getCategoryBySlug(product.categorySlug);
  const related = product.relatedSlugs
    .map((relatedSlug) => getProductBySlug(relatedSlug))
    .filter((item): item is Product => item !== null);

  return (
    <>
      <Header />
      <main className="flex-1">
        <Container className="py-10 sm:py-14">
          {/* Breadcrumb */}
          <nav
            aria-label="Ścieżka nawigacji"
            className="mb-8 flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground"
          >
            <Link href="/sklep" className="transition-colors hover:text-foreground">
              Sklep
            </Link>
            {category ? (
              <>
                <ChevronRight className="size-3.5" />
                <Link
                  href={`/sklep?category=${category.slug}`}
                  className="transition-colors hover:text-foreground"
                >
                  {category.name}
                </Link>
              </>
            ) : null}
            <ChevronRight className="size-3.5" />
            <span className="text-foreground">{product.name}</span>
          </nav>

          {/* Overview */}
          <div className="grid gap-10 lg:grid-cols-2">
            <ProductGallery images={product.images} />

            <div className="flex flex-col gap-6">
              <div className="flex flex-col gap-3">
                {product.badge ? (
                  <Badge variant="secondary" className="uppercase tracking-wide">
                    {product.badge}
                  </Badge>
                ) : null}
                <h1 className="font-display text-3xl font-bold uppercase leading-[1.05] tracking-tight sm:text-4xl">
                  {product.name}
                </h1>
                <p className="text-base leading-relaxed text-muted-foreground">
                  {product.shortDescription}
                </p>
              </div>

              <div className="flex items-baseline gap-2">
                <span className="font-display text-3xl font-bold">
                  {priceLabel(product)}
                </span>
                {product.priceOnRequest ? (
                  <span className="text-sm text-muted-foreground">
                    — produkcja na wymiar
                  </span>
                ) : null}
              </div>

              {/* Variants */}
              <div className="flex flex-col gap-3">
                <h2 className="kicker text-muted-foreground">
                  {product.variants.length > 1 ? "Warianty" : "Wariant"}
                </h2>
                <ul className="flex flex-col divide-y divide-border overflow-hidden rounded-xl border border-border">
                  {product.variants.map((variant) => (
                    <li
                      key={variant.id}
                      className="flex items-center justify-between gap-4 px-4 py-3"
                    >
                      <div className="flex flex-col gap-1">
                        <span className="text-sm font-medium">{variant.label}</span>
                        <span className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                          <span className="font-mono">{variant.sku}</span>
                          <span className="inline-flex items-center gap-1">
                            {variant.inStock ? (
                              <>
                                <Check className="size-3 text-primary" />
                                Dostępny
                              </>
                            ) : (
                              <>
                                <X className="size-3" />
                                Na zamówienie
                              </>
                            )}
                          </span>
                        </span>
                      </div>
                      <span className="shrink-0 font-display text-base font-semibold">
                        {variant.priceOnRequest || variant.price === null
                          ? "Na zapytanie"
                          : formatPLN(variant.price)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-wrap gap-3">
                <Button asChild size="lg">
                  <Link href="/#kontakt">
                    <Phone className="size-4" />
                    Zapytaj o produkt
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline">
                  <a href={company.phoneHref}>{company.phone}</a>
                </Button>
              </div>
            </div>
          </div>

          {/* Description + specs */}
          <div className="mt-14 grid gap-10 lg:grid-cols-[1.4fr_1fr]">
            <div className="flex flex-col gap-4">
              <h2 className="font-display text-xl font-semibold uppercase tracking-tight">
                Opis
              </h2>
              <p className="leading-relaxed text-muted-foreground">
                {product.description}
              </p>
            </div>

            <div className="flex flex-col gap-4">
              <h2 className="font-display text-xl font-semibold uppercase tracking-tight">
                Specyfikacja
              </h2>
              <dl className="overflow-hidden rounded-xl border border-border">
                {product.specs.map((spec, index) => (
                  <div
                    key={spec.label}
                    className={
                      index % 2 === 0
                        ? "flex justify-between gap-4 px-4 py-3 bg-card/40"
                        : "flex justify-between gap-4 px-4 py-3"
                    }
                  >
                    <dt className="text-sm text-muted-foreground">{spec.label}</dt>
                    <dd className="text-right text-sm font-medium">{spec.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          {/* Related */}
          {related.length > 0 ? (
            <>
              <Separator className="my-14" />
              <div className="flex flex-col gap-6">
                <h2 className="font-display text-2xl font-bold uppercase tracking-tight">
                  Powiązane produkty
                </h2>
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {related.map((item) => (
                    <ProductCard key={item.id} product={item} />
                  ))}
                </div>
              </div>
            </>
          ) : null}

          <div className="mt-12">
            <Button asChild variant="ghost">
              <Link href="/sklep">
                <ArrowLeft className="size-4" />
                Wróć do sklepu
              </Link>
            </Button>
          </div>
        </Container>
      </main>
      <Footer />
    </>
  );
}
