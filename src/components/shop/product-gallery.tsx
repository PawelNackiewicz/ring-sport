"use client";

import { useState } from "react";

import { ProductImage } from "@/components/shared/product-image";
import { cn } from "@/lib/utils";
import type { ProductImage as ProductImageType } from "@/lib/products/types";

export function ProductGallery({ images }: { images: ProductImageType[] }) {
  const [active, setActive] = useState(0);
  const current = images[active] ?? images[0];

  return (
    <div className="flex flex-col gap-3">
      <ProductImage
        src={current.url}
        alt={current.alt}
        priority
        sizes="(max-width: 1024px) 100vw, 50vw"
        className="aspect-[4/3] w-full rounded-xl border border-border"
      />

      {images.length > 1 ? (
        <ul className="grid grid-cols-4 gap-3">
          {images.map((image, index) => (
            <li key={image.url + index}>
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
                  src={image.url}
                  alt={image.alt}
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
