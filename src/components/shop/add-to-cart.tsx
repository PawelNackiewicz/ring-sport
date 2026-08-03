"use client";

/* -------------------------------------------------------------------------- */
/*  Add to cart                                                               */
/*                                                                            */
/*  Quantity stepper + submit, for a single retail product. Quote-priced       */
/*  products never render this — the product page shows the quote CTA instead. */
/* -------------------------------------------------------------------------- */

import { useEffect, useState } from "react";
import { Check, Minus, Plus, ShoppingCart } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useCart } from "@/lib/cart/context";
import { MAX_LINE_QUANTITY } from "@/lib/validation/cart";

export function AddToCart({
  productId,
  stock,
}: {
  productId: string;
  /** Available units — caps the stepper. */
  stock: number;
}) {
  const { addProduct, pending, setOpen, error } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  const max = Math.min(stock, MAX_LINE_QUANTITY);

  const handleAdd = async () => {
    setAdded(false);
    await addProduct(productId, quantity);
    setAdded(true);
    setOpen(true); // show the cart sheet as confirmation
  };

  // Drop back to the normal label, otherwise the button stays on "Dodano" and
  // a second add gives the customer no feedback at all.
  useEffect(() => {
    if (!added) return;
    const timer = setTimeout(() => setAdded(false), 2500);
    return () => clearTimeout(timer);
  }, [added]);

  if (stock <= 0) {
    return (
      <p className="rounded-md border border-border bg-card/60 px-4 py-3 text-sm text-muted-foreground">
        Produkt jest chwilowo niedostępny. Napisz lub zadzwoń, a sprawdzimy
        najbliższą dostępność.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center rounded-md border border-border">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-10 rounded-r-none"
            aria-label="Zmniejsz ilość"
            disabled={quantity <= 1}
            onClick={() => setQuantity((value) => Math.max(1, value - 1))}
          >
            <Minus className="size-4" />
          </Button>
          <span
            aria-live="polite"
            aria-label="Ilość"
            className="min-w-10 text-center font-mono text-sm"
          >
            {quantity}
          </span>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-10 rounded-l-none"
            aria-label="Zwiększ ilość"
            disabled={quantity >= max}
            onClick={() => setQuantity((value) => Math.min(max, value + 1))}
          >
            <Plus className="size-4" />
          </Button>
        </div>

        <Button
          type="button"
          size="lg"
          disabled={pending}
          onClick={() => void handleAdd()}
          className="flex-1 sm:flex-none"
        >
          {added && !error ? (
            <>
              <Check className="size-4" />
              Dodano do koszyka
            </>
          ) : (
            <>
              <ShoppingCart className="size-4" />
              {pending ? "Dodawanie…" : "Dodaj do koszyka"}
            </>
          )}
        </Button>
      </div>

      {error ? (
        <p role="alert" className="text-sm font-medium text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}
