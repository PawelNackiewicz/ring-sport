"use client";

import { useState } from "react";
import Image from "next/image";
import { ImageIcon } from "lucide-react";

import { cn } from "@/lib/utils";

/**
 * Product photo with a graceful fallback. Renders an optimized next/image and,
 * if the remote source fails to load, swaps to the same graphite/red
 * placeholder used elsewhere so the layout never shows a broken image.
 */
export function ProductImage({
  src,
  alt,
  className,
  sizes,
  priority,
}: {
  src: string;
  alt: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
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
          priority={priority}
          sizes={sizes ?? "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"}
          className="object-cover"
          onError={() => setFailed(true)}
        />
      )}
    </div>
  );
}
