import { ChevronLeft, ChevronRight } from "lucide-react";

import { LocaleLink as Link } from "@/components/shared/locale-link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** Build a compact page list with `…` gaps around the current page. */
function buildPages(current: number, total: number): (number | "ellipsis")[] {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const pages = new Set<number>([1, total, current, current - 1, current + 1]);
  const sorted = [...pages].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);

  const result: (number | "ellipsis")[] = [];
  let previous = 0;
  for (const page of sorted) {
    if (page - previous > 1) result.push("ellipsis");
    result.push(page);
    previous = page;
  }
  return result;
}

/**
 * Link-based pagination: every page is a real href, so pages are shareable and
 * the back button behaves. Server Component — ships no client JS.
 */
export function ShopPagination({
  page,
  totalPages,
  hrefFor,
}: {
  page: number;
  totalPages: number;
  /** Build the href for a page number, preserving the active filters. */
  hrefFor: (page: number) => string;
}) {
  if (totalPages <= 1) return null;

  const pages = buildPages(page, totalPages);
  const disabled = "pointer-events-none opacity-50";

  return (
    <nav
      aria-label="Paginacja produktów"
      className="flex items-center justify-center gap-1.5"
    >
      <Link
        href={hrefFor(page - 1)}
        aria-label="Poprzednia strona"
        aria-disabled={page <= 1 || undefined}
        className={cn(
          buttonVariants({ variant: "outline", size: "icon" }),
          page <= 1 && disabled,
        )}
      >
        <ChevronLeft className="size-4" />
      </Link>

      {pages.map((entry, index) =>
        entry === "ellipsis" ? (
          <span
            key={`gap-${index}`}
            className="px-2 text-sm text-muted-foreground"
            aria-hidden
          >
            …
          </span>
        ) : (
          <Link
            key={entry}
            href={hrefFor(entry)}
            aria-label={`Strona ${entry}`}
            aria-current={entry === page ? "page" : undefined}
            className={cn(
              buttonVariants({
                variant: entry === page ? "default" : "outline",
                size: "icon",
              }),
              "font-display",
              entry === page && "pointer-events-none",
            )}
          >
            {entry}
          </Link>
        ),
      )}

      <Link
        href={hrefFor(page + 1)}
        aria-label="Następna strona"
        aria-disabled={page >= totalPages || undefined}
        className={cn(
          buttonVariants({ variant: "outline", size: "icon" }),
          page >= totalPages && disabled,
        )}
      >
        <ChevronRight className="size-4" />
      </Link>
    </nav>
  );
}
