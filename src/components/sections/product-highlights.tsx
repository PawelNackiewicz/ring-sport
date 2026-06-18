import Link from "next/link";
import { ArrowRight, Phone } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Container } from "@/components/shared/container";
import { SectionHeading } from "@/components/shared/section-heading";
import { ImagePlaceholder } from "@/components/shared/image-placeholder";
import { products, categories } from "@/lib/site-data";

export function ProductHighlights() {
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
            <Link href="#sklep">
              Zobacz cały sklep
              <ArrowRight />
            </Link>
          </Button>
        </div>

        {/* category pills */}
        <ul className="flex flex-wrap gap-2">
          {categories.map((category) => {
            const Icon = category.icon;
            return (
              <li key={category.label}>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground">
                  <Icon className="size-3.5 text-primary" />
                  {category.label}
                </span>
              </li>
            );
          })}
        </ul>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <Card
              key={`${product.name}-${product.specs}`}
              className="gap-0 overflow-hidden py-0 transition-colors hover:border-primary/50"
            >
              <ImagePlaceholder
                label="Zdjęcie produktu"
                className="aspect-[4/3] w-full rounded-none border-0 border-b border-border"
              />
              <CardContent className="flex flex-1 flex-col gap-3 py-5">
                <div className="flex items-start justify-between gap-3">
                  <span className="kicker text-muted-foreground">
                    {product.category}
                  </span>
                  {product.tag ? (
                    <Badge variant="secondary" className="shrink-0">
                      {product.tag}
                    </Badge>
                  ) : null}
                </div>
                <div className="flex flex-col gap-1">
                  <h3 className="font-display text-lg font-semibold uppercase leading-tight tracking-tight">
                    {product.name}
                  </h3>
                  <p className="text-muted-foreground text-sm">
                    {product.specs}
                  </p>
                </div>
              </CardContent>
              <CardFooter className="flex items-center justify-between gap-3 border-t border-border py-4">
                {product.price ? (
                  <span className="flex items-baseline gap-1.5">
                    {product.priceNote ? (
                      <span className="text-muted-foreground text-xs">
                        {product.priceNote}
                      </span>
                    ) : null}
                    <span className="font-display text-xl font-bold">
                      {product.price}
                    </span>
                  </span>
                ) : (
                  <span className="flex items-center gap-1.5 text-sm font-medium text-primary">
                    <Phone className="size-4" />
                    {product.priceNote}
                  </span>
                )}
                <Button asChild size="sm" variant={product.price ? "default" : "outline"}>
                  <Link href={product.price ? "#sklep" : "#kontakt"}>
                    {product.price ? "Zobacz" : "Zapytaj"}
                  </Link>
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      </Container>
    </section>
  );
}
