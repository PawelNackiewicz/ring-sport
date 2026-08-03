"use client";

/* -------------------------------------------------------------------------- */
/*  Cart page contents                                                        */
/*                                                                            */
/*  The full-page view of the same cart the header sheet shows: line items     */
/*  with quantity controls, re-validation warnings and the order summary.      */
/* -------------------------------------------------------------------------- */

import { Minus, Plus, ShoppingCart, Trash2, TriangleAlert } from "lucide-react";

import { LocaleLink as Link } from "@/components/shared/locale-link";
import { ProductImage } from "@/components/shared/product-image";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useCart } from "@/lib/cart/context";
import type { CartLineView } from "@/lib/db/types";
import { formatPrice } from "@/lib/shop/money";
import { amountToFreeShipping, SHIPPING } from "@/lib/shop/shipping";

export function CartContents() {
  const { cart, loading, pending, error, clearCart } = useCart();
  const { items, summary, warnings } = cart;

  if (loading) return <CartSkeleton />;

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center gap-5 rounded-xl border border-dashed border-border py-20 text-center">
        <ShoppingCart className="size-10 text-muted-foreground/40" />
        <div className="flex flex-col gap-2">
          <p className="font-display text-lg font-semibold uppercase tracking-tight">
            Twój koszyk jest pusty
          </p>
          <p className="max-w-85 text-sm leading-relaxed text-muted-foreground">
            Dodaj produkty ze sklepu albo zaprojektuj ring lub worek w
            konfiguratorze.
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-3">
          <Button asChild>
            <Link href="/sklep">Przejdź do sklepu</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/konfigurator">Zaprojektuj ring</Link>
          </Button>
        </div>
      </div>
    );
  }

  const missingForFreeShipping = amountToFreeShipping(summary.subtotal);

  return (
    <div className="grid gap-8 lg:grid-cols-[1.6fr_1fr] lg:items-start">
      <div className="flex flex-col gap-4">
        {warnings.length > 0 ? (
          <div
            role="status"
            className="flex gap-3 rounded-xl border border-border bg-card/60 p-4"
          >
            <TriangleAlert className="mt-0.5 size-4 shrink-0 text-primary" />
            <ul className="flex flex-col gap-1">
              {warnings.map((warning) => (
                <li key={warning} className="text-sm text-muted-foreground">
                  {warning}
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        {error ? (
          <p
            role="alert"
            className="rounded-md border border-destructive/40 bg-destructive/[0.06] px-3 py-2 text-sm font-medium text-destructive"
          >
            {error}
          </p>
        ) : null}

        <ul className="flex flex-col divide-y divide-border overflow-hidden rounded-xl border border-border">
          {items.map((item) => (
            <CartRow key={item.id} item={item} />
          ))}
        </ul>

        <div className="flex justify-end">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="text-muted-foreground"
            disabled={pending}
            onClick={() => void clearCart()}
          >
            <Trash2 className="size-4" />
            Wyczyść koszyk
          </Button>
        </div>
      </div>

      {/* Summary */}
      <aside className="flex flex-col gap-4 rounded-xl border border-border bg-card/40 p-6 lg:sticky lg:top-24">
        <h2 className="font-display text-lg font-semibold uppercase tracking-tight">
          Podsumowanie
        </h2>

        <dl className="flex flex-col gap-2 text-sm">
          <div className="flex justify-between gap-3">
            <dt className="text-muted-foreground">
              Produkty ({summary.itemsCount} szt.)
            </dt>
            <dd className="font-medium">{formatPrice(summary.subtotal)}</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-muted-foreground">Dostawa</dt>
            <dd className="font-medium">
              {summary.shippingCost === 0
                ? "gratis"
                : formatPrice(summary.shippingCost)}
            </dd>
          </div>
        </dl>

        {missingForFreeShipping > 0 ? (
          <p className="rounded-md border border-border bg-background/60 px-3 py-2 text-xs leading-relaxed text-muted-foreground">
            Do darmowej dostawy brakuje {formatPrice(missingForFreeShipping)}
            {" "}(próg: {formatPrice(SHIPPING.freeFrom)}).
          </p>
        ) : null}

        <div className="flex items-baseline justify-between gap-3 border-t border-border pt-4">
          <span className="font-medium">Razem</span>
          <span className="font-display text-2xl font-bold">
            {formatPrice(summary.total)}
          </span>
        </div>

        {summary.hasEstimates ? (
          <p className="text-xs leading-relaxed text-muted-foreground">
            Koszyk zawiera produkty wyceniane indywidualnie — podana kwota jest
            wstępna, a ostateczną ofertę potwierdzimy po kontakcie.
          </p>
        ) : null}

        <Button asChild size="lg" className="w-full">
          <Link href="/zamowienie">Przejdź do zamówienia</Link>
        </Button>
        <Button asChild variant="outline" className="w-full">
          <Link href="/sklep">Kontynuuj zakupy</Link>
        </Button>
      </aside>
    </div>
  );
}

function CartRow({ item }: { item: CartLineView }) {
  const { setQuantity, removeItem, pending } = useCart();
  const atStockLimit = item.stock !== null && item.quantity >= item.stock;

  return (
    <li className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
      <Link href={item.href} className="shrink-0" aria-label={item.name}>
        <ProductImage
          src={item.image}
          alt={item.name}
          sizes="120px"
          className="aspect-[4/3] w-full rounded-lg border border-border sm:w-32"
        />
      </Link>

      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <Link
          href={item.href}
          className="font-medium transition-colors hover:text-primary"
        >
          {item.name}
        </Link>
        {item.variantLabel ? (
          <span className="text-sm text-muted-foreground">
            {item.variantLabel}
          </span>
        ) : null}
        <span className="font-mono text-xs text-muted-foreground">
          {item.sku}
        </span>
        {item.isEstimate ? (
          <span className="text-xs text-muted-foreground">
            wycena wstępna — potwierdzimy po kontakcie
          </span>
        ) : null}
      </div>

      <div className="flex items-center gap-4 sm:flex-col sm:items-end sm:gap-2">
        <div className="flex items-center rounded-md border border-border">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-9 rounded-r-none"
            aria-label={`Zmniejsz ilość: ${item.name}`}
            disabled={pending}
            onClick={() => void setQuantity(item.id, item.quantity - 1)}
          >
            <Minus className="size-3.5" />
          </Button>
          <span className="min-w-9 text-center font-mono text-sm">
            {item.quantity}
          </span>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-9 rounded-l-none"
            aria-label={`Zwiększ ilość: ${item.name}`}
            disabled={pending || atStockLimit}
            onClick={() => void setQuantity(item.id, item.quantity + 1)}
          >
            <Plus className="size-3.5" />
          </Button>
        </div>

        <div className="ml-auto text-right sm:ml-0">
          <p className="font-display text-lg font-semibold">
            {formatPrice(item.lineTotal)}
          </p>
          {item.quantity > 1 ? (
            <p className="text-xs text-muted-foreground">
              {formatPrice(item.unitPrice)} / szt.
            </p>
          ) : null}
        </div>

        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-9 text-muted-foreground"
          aria-label={`Usuń ${item.name} z koszyka`}
          disabled={pending}
          onClick={() => void removeItem(item.id)}
        >
          <Trash2 className="size-4" />
        </Button>
      </div>
    </li>
  );
}

function CartSkeleton() {
  return (
    <div className="grid gap-8 lg:grid-cols-[1.6fr_1fr] lg:items-start">
      <div className="flex flex-col divide-y divide-border overflow-hidden rounded-xl border border-border">
        {Array.from({ length: 3 }, (_, index) => (
          <div key={index} className="flex gap-4 p-4">
            <Skeleton className="aspect-[4/3] w-32 rounded-lg" />
            <div className="flex flex-1 flex-col gap-2">
              <Skeleton className="h-5 w-2/3" />
              <Skeleton className="h-4 w-24" />
            </div>
            <Skeleton className="h-9 w-28" />
          </div>
        ))}
      </div>
      <Skeleton className="h-80 rounded-xl" />
    </div>
  );
}
