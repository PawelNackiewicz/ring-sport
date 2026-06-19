"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { SlidersHorizontal } from "lucide-react";

import { Spinner } from "@/components/ui/spinner";
import { ProductCard } from "@/components/shop/product-card";
import { ShopPagination } from "@/components/shop/shop-pagination";
import { cn } from "@/lib/utils";
import type {
  Category,
  ListResponse,
  Product,
  SortOption,
} from "@/lib/products/types";

const PAGE_SIZE = 9;

type SortValue = SortOption | "";

const SORT_OPTIONS: { value: SortValue; label: string }[] = [
  { value: "", label: "Domyślne" },
  { value: "price_asc", label: "Cena: od najniższej" },
  { value: "price_desc", label: "Cena: od najwyższej" },
  { value: "name", label: "Nazwa: A–Z" },
];

export function ShopBrowser({ initialCategory }: { initialCategory?: string }) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [category, setCategory] = useState<string>(initialCategory ?? "all");
  const [sort, setSort] = useState<SortValue>("");
  const [page, setPage] = useState(1);

  const [products, setProducts] = useState<Product[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const topRef = useRef<HTMLDivElement>(null);

  // Categories are static for the session — fetch once.
  useEffect(() => {
    let active = true;
    fetch("/api/categories")
      .then((res) => res.json())
      .then((json: ListResponse<Category>) => {
        if (active) setCategories(json.data);
      })
      .catch(() => {
        /* category pills are non-critical; the grid still works */
      });
    return () => {
      active = false;
    };
  }, []);

  // Re-fetch the product list whenever a filter, sort or page changes.
  // `loading` is switched on by the event handlers (and is `true` on mount),
  // so the effect only ever updates state from async callbacks.
  useEffect(() => {
    let active = true;
    const controller = new AbortController();

    const params = new URLSearchParams({
      page: String(page),
      limit: String(PAGE_SIZE),
    });
    if (category !== "all") params.set("category", category);
    if (sort) params.set("sort", sort);

    fetch(`/api/products?${params.toString()}`, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<ListResponse<Product>>;
      })
      .then((json) => {
        if (!active) return;
        setProducts(json.data);
        setTotal(json.meta.total);
        setTotalPages(json.meta.totalPages);
      })
      .catch((err: unknown) => {
        if (!active || (err instanceof DOMException && err.name === "AbortError")) {
          return;
        }
        setError("Nie udało się pobrać produktów. Spróbuj ponownie.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [category, sort, page]);

  // Flip into the loading state as part of the user interaction so the effect
  // never has to call setState synchronously in its body.
  const beginRequest = useCallback(() => {
    setLoading(true);
    setError(null);
  }, []);

  const changeCategory = useCallback(
    (slug: string) => {
      beginRequest();
      setCategory(slug);
      setPage(1);
    },
    [beginRequest],
  );

  const changeSort = useCallback(
    (value: SortValue) => {
      beginRequest();
      setSort(value);
      setPage(1);
    },
    [beginRequest],
  );

  const goToPage = useCallback(
    (next: number) => {
      beginRequest();
      setPage(next);
      topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    },
    [beginRequest],
  );

  return (
    <div className="flex flex-col gap-8">
      <div ref={topRef} className="scroll-mt-24" />

      {/* Filters */}
      <div className="flex flex-col gap-4">
        <ul className="flex flex-wrap gap-2">
          <FilterPill
            active={category === "all"}
            onClick={() => changeCategory("all")}
          >
            Wszystkie
          </FilterPill>
          {categories.map((item) => (
            <FilterPill
              key={item.slug}
              active={category === item.slug}
              onClick={() => changeCategory(item.slug)}
            >
              {item.name}
              <span className="ml-1.5 text-xs opacity-60">{item.productCount}</span>
            </FilterPill>
          ))}
        </ul>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted-foreground" aria-live="polite">
            {loading
              ? "Ładowanie…"
              : `Znaleziono ${total} ${plural(total, "produkt", "produkty", "produktów")}`}
          </p>
          <label className="flex items-center gap-2 text-sm">
            <SlidersHorizontal className="size-4 text-muted-foreground" />
            <span className="sr-only">Sortuj</span>
            <select
              value={sort}
              onChange={(event) => changeSort(event.target.value as SortValue)}
              className="h-9 rounded-md border border-border bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {/* Results */}
      {error ? (
        <div className="grid place-items-center rounded-xl border border-border bg-card/40 py-20 text-center">
          <p className="text-sm text-muted-foreground">{error}</p>
        </div>
      ) : (
        <div className="relative min-h-[320px]">
          {loading ? (
            <div className="absolute inset-0 z-10 grid place-items-center rounded-xl bg-background/60 backdrop-blur-[1px]">
              <Spinner className="size-8" label="Ładowanie produktów" />
            </div>
          ) : null}

          {!loading && products.length === 0 ? (
            <div className="grid place-items-center rounded-xl border border-dashed border-border py-20 text-center">
              <p className="text-sm text-muted-foreground">
                Brak produktów dla wybranych filtrów.
              </p>
            </div>
          ) : (
            <div
              className={cn(
                "grid gap-5 transition-opacity sm:grid-cols-2 lg:grid-cols-3",
                loading && "pointer-events-none opacity-40",
              )}
            >
              {products.map((product, index) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  priority={index < 3}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {!error ? (
        <ShopPagination
          page={page}
          totalPages={totalPages}
          onPageChange={goToPage}
        />
      ) : null}
    </div>
  );
}

function FilterPill({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <li>
      <button
        type="button"
        onClick={onClick}
        aria-pressed={active}
        className={cn(
          "inline-flex items-center rounded-full border px-3 py-1.5 text-xs font-medium transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
          active
            ? "border-primary bg-primary text-primary-foreground"
            : "border-border bg-background text-muted-foreground hover:border-primary/50 hover:text-foreground",
        )}
      >
        {children}
      </button>
    </li>
  );
}

/** Polish plural: 1 / 2–4 / 5+ (and teens). */
function plural(n: number, one: string, few: string, many: string): string {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (n === 1) return one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
  return many;
}
