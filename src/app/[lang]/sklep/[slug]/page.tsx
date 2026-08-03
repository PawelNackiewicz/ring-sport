import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLeft, ChevronRight, Phone } from "lucide-react";

import { LocaleLink as Link } from "@/components/shared/locale-link";
import { Header } from "@/components/sections/header";
import { Footer } from "@/components/sections/footer";
import { Container } from "@/components/shared/container";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { AddToCart } from "@/components/shop/add-to-cart";
import { ProductGallery } from "@/components/shop/product-gallery";
import { ProductCard } from "@/components/shop/product-card";
import { QuoteSheet } from "@/components/shop/quote-sheet";
import { categoriesRepo, productsRepo } from "@/lib/db/repositories/products";
import { formatPrice } from "@/lib/shop/money";
import {
  descriptionParagraphs,
  displayTags,
  priceLabel,
  stockState,
} from "@/lib/shop/product-display";
import { amountToFreeShipping, SHIPPING } from "@/lib/shop/shipping";
import { company } from "@/lib/site-data";

/** Same-category suggestions shown at the bottom. */
const RELATED_COUNT = 4;

/**
 * Prerender every product page at build time — the catalog is static, so there
 * is no reason to render these per request. Combined with the locale params
 * from the `[lang]` layout this covers the whole catalog in every language.
 */
export async function generateStaticParams() {
  const slugs = await productsRepo.listSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await productsRepo.findBySlug(slug);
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

  const product = await productsRepo.findBySlug(slug);
  if (!product) notFound();

  const [category, related] = await Promise.all([
    categoriesRepo.findBySlug(product.categorySlug),
    productsRepo.findRelated(product, RELATED_COUNT),
  ]);

  const isQuote = product.pricingMode === "quote";
  const stock = stockState(product);
  const tags = displayTags(product);
  const paragraphs = descriptionParagraphs(product);
  const attributes = Object.entries(product.attributes);

  const missingForFreeShipping =
    product.price === null ? 0 : amountToFreeShipping(product.price);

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
            <ProductGallery images={product.images} productName={product.name} />

            <div className="flex flex-col gap-6">
              <div className="flex flex-col gap-3">
                {tags.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {tags.map((tag) => (
                      <Badge
                        key={tag}
                        variant="secondary"
                        className="uppercase tracking-wide"
                      >
                        {tag}
                      </Badge>
                    ))}
                  </div>
                ) : null}
                <h1 className="font-display text-3xl font-bold uppercase leading-[1.05] tracking-tight sm:text-4xl">
                  {product.name}
                </h1>
                <p className="text-base leading-relaxed text-muted-foreground">
                  {product.shortDescription}
                </p>
              </div>

              {/* Price */}
              <div className="flex flex-col gap-1.5">
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <span
                    className={
                      isQuote
                        ? "font-display text-2xl font-bold text-primary"
                        : "font-display text-3xl font-bold"
                    }
                  >
                    {priceLabel(product)}
                  </span>
                  <span className="text-sm text-muted-foreground">
                    {isQuote
                      ? "— produkcja na wymiar, wycena indywidualna"
                      : "z VAT"}
                  </span>
                </div>

                {!isQuote ? (
                  <p className="text-sm text-muted-foreground">
                    {missingForFreeShipping === 0
                      ? "Dostawa gratis."
                      : `Dostawa ${formatPrice(SHIPPING.flatRate)} — gratis od ${formatPrice(SHIPPING.freeFrom)}.`}
                  </p>
                ) : null}
              </div>

              {/* Availability + SKU */}
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
                <span
                  className={
                    stock.available
                      ? "font-medium text-primary"
                      : "font-medium text-muted-foreground"
                  }
                >
                  {stock.label}
                </span>
                <span className="font-mono text-xs text-muted-foreground">
                  SKU {product.sku}
                </span>
              </div>

              {/* Primary action: buy, or ask for a quote */}
              {isQuote ? (
                <div className="flex flex-col gap-3">
                  <div className="flex flex-wrap gap-3">
                    <QuoteSheet
                      productId={product.id}
                      productName={product.name}
                      defaultType={
                        product.categorySlug === "klatki-mma" ? "klatka" : "ring"
                      }
                      trigger={
                        <Button size="lg">
                          <Phone className="size-4" />
                          Zapytaj o wycenę
                        </Button>
                      }
                    />
                    <Button asChild size="lg" variant="outline">
                      <a href={company.phoneHref}>{company.phone}</a>
                    </Button>
                  </div>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    Możesz też złożyć wstępną specyfikację w{" "}
                    <Link
                      href="/konfigurator"
                      className="font-medium text-foreground underline underline-offset-4"
                    >
                      konfiguratorze
                    </Link>{" "}
                    — przygotujemy wycenę na jej podstawie.
                  </p>
                </div>
              ) : (
                <AddToCart productId={product.id} stock={product.stock} />
              )}
            </div>
          </div>

          {/* Description + attributes */}
          <div className="mt-14 grid gap-10 lg:grid-cols-[1.4fr_1fr]">
            <div className="flex flex-col gap-4">
              <h2 className="font-display text-xl font-semibold uppercase tracking-tight">
                Opis
              </h2>
              <div className="flex flex-col gap-4">
                {paragraphs.map((paragraph) => (
                  <p key={paragraph} className="leading-relaxed text-muted-foreground">
                    {paragraph}
                  </p>
                ))}
              </div>
            </div>

            {attributes.length > 0 ? (
              <div className="flex flex-col gap-4">
                <h2 className="font-display text-xl font-semibold uppercase tracking-tight">
                  Specyfikacja
                </h2>
                <dl className="overflow-hidden rounded-xl border border-border">
                  {attributes.map(([label, value], index) => (
                    <div
                      key={label}
                      className={
                        index % 2 === 0
                          ? "flex justify-between gap-4 bg-card/40 px-4 py-3"
                          : "flex justify-between gap-4 px-4 py-3"
                      }
                    >
                      <dt className="text-sm capitalize text-muted-foreground">
                        {label}
                      </dt>
                      <dd className="text-right text-sm font-medium">{value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            ) : null}
          </div>

          {/* Related */}
          {related.length > 0 ? (
            <>
              <Separator className="my-14" />
              <div className="flex flex-col gap-6">
                <h2 className="font-display text-2xl font-bold uppercase tracking-tight">
                  Powiązane produkty
                </h2>
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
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
