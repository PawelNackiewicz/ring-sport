import { ArrowRight, Phone } from "lucide-react";

import { LocaleLink as Link } from "@/components/shared/locale-link";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { ProductImage } from "@/components/shared/product-image";
import { priceLabel } from "@/lib/products/format";
import type { Product } from "@/lib/products/types";

export function ProductCard({
  product,
  priority,
}: {
  product: Product;
  priority?: boolean;
}) {
  const href = `/sklep/${product.slug}`;
  const cover = product.images[0];

  return (
    <Card className="group gap-0 overflow-hidden py-0 transition-colors hover:border-primary/50">
      <Link href={href} className="relative block" aria-label={product.name}>
        <ProductImage
          src={cover.url}
          alt={cover.alt}
          priority={priority}
          className="aspect-[4/3] w-full border-b border-border"
        />
        {product.badge ? (
          <Badge
            variant="secondary"
            className="absolute left-3 top-3 uppercase tracking-wide"
          >
            {product.badge}
          </Badge>
        ) : null}
      </Link>

      <CardContent className="flex flex-1 flex-col gap-2 py-5">
        <h3 className="font-display text-lg font-semibold uppercase leading-tight tracking-tight">
          <Link href={href} className="outline-none after:absolute hover:text-primary">
            {product.name}
          </Link>
        </h3>
        <p className="line-clamp-2 text-sm text-muted-foreground">
          {product.shortDescription}
        </p>
      </CardContent>

      <CardFooter className="flex items-center justify-between gap-3 border-t border-border py-4">
        {product.priceOnRequest ? (
          <span className="flex items-center gap-1.5 text-sm font-medium text-primary">
            <Phone className="size-4" />
            {priceLabel(product)}
          </span>
        ) : (
          <span className="font-display text-xl font-bold">
            {priceLabel(product)}
          </span>
        )}
        <Link
          href={href}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          Szczegóły
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </CardFooter>
    </Card>
  );
}
