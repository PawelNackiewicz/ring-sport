"use client";

/* -------------------------------------------------------------------------- */
/*  Cart button + sheet                                                       */
/*                                                                            */
/*  Header entry point to the cart: icon with a line-item badge, opening a    */
/*  sheet with the cart contents. Checkout does not exist yet — the sheet     */
/*  hands off to the contact section, matching the quote-driven sales flow.   */
/* -------------------------------------------------------------------------- */

import { Minus, Plus, ShoppingCart, Trash2 } from "lucide-react";

import { LocaleLink as Link } from "@/components/shared/locale-link";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useCart } from "@/lib/cart/context";
import { formatPLN } from "@/lib/products/format";
import type { CartItem } from "@/lib/cart/types";

function CartLine({ item }: { item: CartItem }) {
  const { removeItem, setQuantity } = useCart();
  const configPreview = item.configuration?.summary.slice(0, 3) ?? [];

  return (
    <li className="flex flex-col gap-3 py-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-0.5">
          {item.href ? (
            <SheetClose asChild>
              <Link
                href={item.href}
                className="truncate text-sm font-semibold transition-colors hover:text-primary"
              >
                {item.name}
              </Link>
            </SheetClose>
          ) : (
            <span className="truncate text-sm font-semibold">{item.name}</span>
          )}
          {item.variantLabel ? (
            <span className="text-xs text-muted-foreground">
              {item.variantLabel}
            </span>
          ) : null}
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-8 shrink-0 text-muted-foreground"
          aria-label={`Usuń ${item.name} z koszyka`}
          onClick={() => removeItem(item.id)}
        >
          <Trash2 className="size-4" />
        </Button>
      </div>

      {configPreview.length > 0 ? (
        <ul className="flex flex-col gap-0.5 border-l-2 border-border pl-3">
          {configPreview.map((row) => (
            <li key={row.label} className="text-xs text-muted-foreground">
              {row.value}
            </li>
          ))}
          {item.configuration &&
          item.configuration.summary.length > configPreview.length ? (
            <li className="text-xs text-muted-foreground/70">
              + {item.configuration.summary.length - configPreview.length}{" "}
              dalszych pozycji specyfikacji
            </li>
          ) : null}
        </ul>
      ) : null}

      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center rounded-md border border-border">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-8 rounded-r-none"
            aria-label="Zmniejsz ilość"
            onClick={() => setQuantity(item.id, item.quantity - 1)}
          >
            <Minus className="size-3.5" />
          </Button>
          <span className="min-w-8 text-center font-mono text-sm">
            {item.quantity}
          </span>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-8 rounded-l-none"
            aria-label="Zwiększ ilość"
            onClick={() => setQuantity(item.id, item.quantity + 1)}
          >
            <Plus className="size-3.5" />
          </Button>
        </div>
        <div className="text-right">
          <p className="font-display text-base font-semibold">
            {item.unitPrice === null
              ? "Na zapytanie"
              : formatPLN(item.unitPrice * item.quantity)}
          </p>
          {item.isEstimate ? (
            <p className="text-[11px] text-muted-foreground">wycena wstępna</p>
          ) : null}
        </div>
      </div>
    </li>
  );
}

export function CartButton() {
  const { items, itemCount, subtotal, hasIndicativePricing, isOpen, setOpen, clearCart } =
    useCart();

  return (
    <Sheet open={isOpen} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          variant="outline"
          size="icon"
          aria-label={`Koszyk, ${itemCount} szt.`}
          className="relative"
        >
          <ShoppingCart className="size-4.5" />
          {itemCount > 0 ? (
            <span className="absolute -top-1.5 -right-1.5 grid min-w-4.5 place-items-center rounded-full bg-primary px-1 font-mono text-[10px] font-semibold text-primary-foreground">
              {itemCount}
            </span>
          ) : null}
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-full max-w-md sm:max-w-md">
        <SheetHeader>
          <SheetTitle className="font-display text-lg uppercase tracking-tight">
            Koszyk
          </SheetTitle>
          <SheetDescription>
            {itemCount === 0
              ? "Twój koszyk jest pusty."
              : `Pozycje w koszyku: ${itemCount}`}
          </SheetDescription>
        </SheetHeader>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
            <ShoppingCart className="size-10 text-muted-foreground/40" />
            <p className="max-w-55 text-sm leading-relaxed text-muted-foreground">
              Dodaj produkty ze sklepu albo zaprojektuj ring lub worek w
              konfiguratorze.
            </p>
            <SheetClose asChild>
              <Button asChild variant="outline">
                <Link href="/konfigurator">Zaprojektuj swój ring</Link>
              </Button>
            </SheetClose>
            <SheetClose asChild>
              <Button asChild variant="outline">
                <Link href="/konfigurator-worka">Zaprojektuj swój worek</Link>
              </Button>
            </SheetClose>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-border overflow-y-auto px-6">
              {items.map((item) => (
                <CartLine key={item.id} item={item} />
              ))}
            </ul>

            <div className="flex flex-col gap-4 border-t border-border p-6">
              <div className="flex items-baseline justify-between gap-3">
                <span className="text-sm font-medium">Razem</span>
                <span className="font-display text-2xl font-bold">
                  {formatPLN(subtotal)}
                </span>
              </div>
              {hasIndicativePricing ? (
                <p className="text-xs leading-relaxed text-muted-foreground">
                  Koszyk zawiera produkty wyceniane indywidualnie — ostateczną
                  ofertę potwierdzimy po kontakcie.
                </p>
              ) : null}
              {/* TODO(backend): replace with the checkout flow once orders
                  are handled server-side. */}
              <SheetClose asChild>
                <Button asChild size="lg" className="w-full">
                  <Link href="/#kontakt">Zapytaj o realizację</Link>
                </Button>
              </SheetClose>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="self-center text-muted-foreground"
                onClick={clearCart}
              >
                Wyczyść koszyk
              </Button>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
