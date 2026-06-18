import Image from "next/image";
import { ImageIcon } from "lucide-react";

import { cn } from "@/lib/utils";

/**
 * Realization-photo placeholder.
 *
 * Pass `src` (a file in /public or a static import) to render an optimized
 * next/image; otherwise an elegant labelled placeholder is shown. This keeps
 * the layout stable and makes swapping in real Ring-Sport photos trivial.
 */
export function ImagePlaceholder({
  src,
  alt,
  label = "Zdjęcie realizacji Ring-Sport",
  className,
  priority,
}: {
  src?: string;
  alt?: string;
  label?: string;
  className?: string;
  priority?: boolean;
}) {
  return (
    <div
      className={cn(
        "relative isolate overflow-hidden rounded-xl border border-border bg-card",
        className,
      )}
    >
      {src ? (
        <Image
          src={src}
          alt={alt ?? label}
          fill
          priority={priority}
          className="object-cover"
          sizes="(max-width: 1024px) 100vw, 60vw"
        />
      ) : (
        <>
          {/* graphite gradient + red corner glow */}
          <div className="absolute inset-0 bg-[radial-gradient(120%_120%_at_85%_-10%,oklch(0.585_0.214_23.5/0.22),transparent_55%)]" />
          <div
            className="absolute inset-0 opacity-[0.5]"
            style={{
              backgroundImage:
                "linear-gradient(to right, oklch(1 0 0 / 0.04) 1px, transparent 1px), linear-gradient(to bottom, oklch(1 0 0 / 0.04) 1px, transparent 1px)",
              backgroundSize: "44px 44px",
            }}
          />
          <div className="absolute inset-0 grid place-items-center p-6">
            <div className="flex flex-col items-center gap-3 text-center">
              <span className="grid size-12 place-items-center rounded-full border border-border bg-background/60 text-muted-foreground">
                <ImageIcon className="size-5" />
              </span>
              <span className="kicker text-muted-foreground">{label}</span>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
