"use client";

import { useState } from "react";
import Image from "next/image";
import { ImageIcon } from "lucide-react";

import { cn } from "@/lib/utils";

/**
 * Product photo with a graceful fallback. Sources are local SVG plates under
 * `/public/products`, which `next/image` serves unoptimized automatically; if
 * one ever fails to load we swap to the same graphite/red placeholder used
 * elsewhere so the layout never shows a broken image.
 */
export function ProductImage({
  src,
  alt,
  className,
  sizes,
  eager,
}: {
  src: string;
  alt: string;
  className?: string;
  sizes?: string;
  /**
   * Load immediately instead of lazily — for above-the-fold images.
   * Next 16 deprecated `priority`; `loading="eager"` is the replacement for
   * everything that is not a single, unambiguous LCP element.
   */
  eager?: boolean;
}) {
  const [failed, setFailed] = useState(false);

  return (
    <div className={cn("relative isolate overflow-hidden bg-card", className)}>
      {failed ? (
        <>
          <div className="absolute inset-0 bg-[radial-gradient(120%_120%_at_85%_-10%,oklch(0.585_0.214_23.5/0.22),transparent_55%)]" />
          <div className="absolute inset-0 grid place-items-center">
            <span className="grid size-12 place-items-center rounded-full border border-border bg-background/60 text-muted-foreground">
              <ImageIcon className="size-5" />
            </span>
          </div>
        </>
      ) : (
        <Image
          src={src}
          alt={alt}
          fill
          loading={eager ? "eager" : "lazy"}
          sizes={sizes ?? "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"}
          className="object-cover"
          onError={() => setFailed(true)}
        />
      )}
    </div>
  );
}
