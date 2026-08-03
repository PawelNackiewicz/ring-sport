"use client";

import { useState } from "react";

import { ProductImage } from "@/components/shared/product-image";
import { cn } from "@/lib/utils";

export function ProductGallery({
  images,
  productName,
}: {
  /** Image paths under `/public`, as stored on the product. */
  images: string[];
  productName: string;
}) {
  const [active, setActive] = useState(0);
  const current = images[active] ?? images[0];

  return (
    <div className="flex flex-col gap-3">
      <ProductImage
        src={current}
        alt={productName}
        eager
        sizes="(max-width: 1024px) 100vw, 50vw"
        className="aspect-[4/3] w-full rounded-xl border border-border"
      />

      {images.length > 1 ? (
        <ul className="grid grid-cols-4 gap-3">
          {images.map((image, index) => (
            <li key={`${image}-${index}`}>
              <button
                type="button"
                onClick={() => setActive(index)}
                aria-label={`Pokaż zdjęcie ${index + 1}`}
                aria-current={index === active ? "true" : undefined}
                className={cn(
                  "block w-full overflow-hidden rounded-lg border transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
                  index === active
                    ? "border-primary"
                    : "border-border hover:border-primary/50",
                )}
              >
                <ProductImage
                  src={image}
                  alt={`${productName} — zdjęcie ${index + 1}`}
                  sizes="120px"
                  className="aspect-[4/3] w-full"
                />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
