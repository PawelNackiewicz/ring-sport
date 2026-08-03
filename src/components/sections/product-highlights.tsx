import { ArrowRight } from "lucide-react";

import { LocaleLink as Link } from "@/components/shared/locale-link";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/shared/container";
import { SectionHeading } from "@/components/shared/section-heading";
import { ProductCard } from "@/components/shop/product-card";
import { categoriesRepo, productsRepo } from "@/lib/db/repositories/products";

/** Cards in the grid — kept in step with the 3-column layout below. */
const FEATURED_COUNT = 6;

export async function ProductHighlights() {
  const [featured, categories] = await Promise.all([
    productsRepo.findFeatured(FEATURED_COUNT),
    categoriesRepo.list(),
  ]);

  return (
    <section id="sklep" className="scroll-mt-20 border-y border-border bg-card/30 py-16 sm:py-20">
      <Container className="flex flex-col gap-10">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <SectionHeading
            kicker="Sklep"
            title="Najczęściej wybierany sprzęt"
            description="Produkty z naszej bieżącej oferty — w cenach detalicznych."
          />
          <Button asChild variant="outline" size="lg" className="shrink-0">
            <Link href="/sklep">
              Zobacz cały sklep
              <ArrowRight />
            </Link>
          </Button>
        </div>

        {/* category pills — link into the shop pre-filtered */}
        <ul className="flex flex-wrap gap-2">
          {categories.map((category) => (
            <li key={category.slug}>
              <Link
                href={`/sklep?category=${category.slug}`}
                className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground"
              >
                {category.name}
                <span className="text-[0.7rem] opacity-60">{category.productCount}</span>
              </Link>
            </li>
          ))}
        </ul>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((product, index) => (
            <ProductCard key={product.id} product={product} eager={index < 3} />
          ))}
        </div>
      </Container>
    </section>
  );
}
