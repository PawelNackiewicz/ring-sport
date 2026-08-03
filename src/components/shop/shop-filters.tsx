"use client";

/* -------------------------------------------------------------------------- */
/*  Shop filters                                                              */
/*                                                                            */
/*  Every control writes to the query string rather than to local state, so    */
/*  the server re-renders the grid from the URL. That keeps a filtered view    */
/*  linkable and makes the back button behave.                                 */
/* -------------------------------------------------------------------------- */

import { useEffect, useRef, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import type { Category } from "@/lib/db/types";
import { patchShopParams, type ShopParamPatch } from "@/lib/shop/shop-url";
import { cn } from "@/lib/utils";
import { PRODUCT_SORTS, type ProductSort } from "@/lib/validation/catalog";

const SORT_LABELS: Record<ProductSort, string> = {
  "price-asc": "Cena: od najniższej",
  "price-desc": "Cena: od najwyższej",
  newest: "Najnowsze",
  "name-asc": "Nazwa: A–Z",
};

/** Price inputs are in złoty; the URL and the API speak grosze. */
function toGroszeParam(zloty: string): string | null {
  const trimmed = zloty.trim();
  if (trimmed === "") return null;
  const parsed = Number(trimmed.replace(",", "."));
  if (!Number.isFinite(parsed) || parsed < 0) return null;
  return String(Math.round(parsed * 100));
}

function toZlotyValue(grosze: string | null): string {
  if (!grosze) return "";
  const parsed = Number(grosze);
  return Number.isFinite(parsed) ? String(Math.round(parsed / 100)) : "";
}

export function ShopFilters({
  categories,
  totalLabel,
}: {
  categories: Category[];
  /** e.g. "Znaleziono 46 produktów" — rendered next to the sort control. */
  totalLabel: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const activeCategory = searchParams.get("category");
  const activeSort = searchParams.get("sort") ?? "";
  const inStockOnly = searchParams.get("inStock") === "true";

  const currentSearch = searchParams.get("q") ?? "";
  const currentMin = toZlotyValue(searchParams.get("minPrice"));
  const currentMax = toZlotyValue(searchParams.get("maxPrice"));

  const formRef = useRef<HTMLFormElement>(null);

  /**
   * Keep the uncontrolled inputs in step with the URL (back/forward, or the
   * "Wyczyść" button) by writing to the DOM rather than remounting the form —
   * remounting would steal focus mid-typing. The focused field is skipped so a
   * navigation can never yank text out from under the cursor, and writing to
   * `.value` is not React state, so this stays clear of the effect lint rule.
   */
  useEffect(() => {
    const form = formRef.current;
    if (!form) return;

    const sync = (name: string, value: string) => {
      const field = form.elements.namedItem(name);
      if (field instanceof HTMLInputElement && field !== document.activeElement) {
        field.value = value;
      }
    };

    sync("q", currentSearch);
    sync("minPrice", currentMin);
    sync("maxPrice", currentMax);
  }, [currentSearch, currentMin, currentMax]);

  const apply = (patch: ShopParamPatch) => {
    const next = patchShopParams(searchParams, patch);
    const query = next.toString();
    startTransition(() => {
      router.push(query ? `${pathname}?${query}` : pathname, { scroll: false });
    });
  };

  /**
   * The text inputs are uncontrolled and read straight off the form on submit,
   * so there is no local state to keep in step with the URL — a back-navigation
   * simply re-renders them from the new `defaultValue`s (see the `key` below).
   */
  const applyTextFilters = (form: HTMLFormElement) => {
    const data = new FormData(form);
    const read = (name: string) => String(data.get(name) ?? "");

    apply({
      q: read("q").trim() || null,
      minPrice: toGroszeParam(read("minPrice")),
      maxPrice: toGroszeParam(read("maxPrice")),
    });
  };

  const anyFilterActive =
    Boolean(activeCategory) ||
    inStockOnly ||
    currentSearch !== "" ||
    currentMin !== "" ||
    currentMax !== "";

  return (
    <div className={cn("flex flex-col gap-5", isPending && "opacity-70")}>
      {/* Categories */}
      <ul className="flex flex-wrap gap-2">
        <FilterPill
          active={!activeCategory}
          onClick={() => apply({ category: null })}
        >
          Wszystkie
        </FilterPill>
        {categories.map((category) => (
          <FilterPill
            key={category.slug}
            active={activeCategory === category.slug}
            onClick={() => apply({ category: category.slug })}
          >
            {category.name}
            <span className="ml-1.5 text-xs opacity-60">
              {category.productCount}
            </span>
          </FilterPill>
        ))}
      </ul>

      {/* Search + price + availability */}
      <form
        ref={formRef}
        onSubmit={(event) => {
          event.preventDefault();
          applyTextFilters(event.currentTarget);
        }}
        className="flex flex-col gap-3 rounded-xl border border-border bg-card/40 p-4 sm:flex-row sm:flex-wrap sm:items-end"
      >
        <div className="flex min-w-50 flex-1 flex-col gap-1.5">
          <label htmlFor="shop-q" className="text-xs font-medium text-muted-foreground">
            Szukaj
          </label>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="shop-q"
              name="q"
              defaultValue={currentSearch}
              placeholder="np. worek, rękawice, SKU"
              className="pl-9"
            />
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="shop-min" className="text-xs font-medium text-muted-foreground">
            Cena od (zł)
          </label>
          <Input
            id="shop-min"
            name="minPrice"
            defaultValue={currentMin}
            inputMode="numeric"
            placeholder="0"
            className="w-28"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="shop-max" className="text-xs font-medium text-muted-foreground">
            Cena do (zł)
          </label>
          <Input
            id="shop-max"
            name="maxPrice"
            defaultValue={currentMax}
            inputMode="numeric"
            placeholder="2000"
            className="w-28"
          />
        </div>

        <label className="flex h-10 cursor-pointer items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(event) =>
              apply({ inStock: event.target.checked ? "true" : null })
            }
            className="size-4 accent-primary"
          />
          Tylko dostępne
        </label>

        <Button type="submit" variant="outline">
          Filtruj
        </Button>

        {anyFilterActive ? (
          <Button
            type="button"
            variant="ghost"
            onClick={() =>
              apply({
                q: null,
                category: null,
                minPrice: null,
                maxPrice: null,
                inStock: null,
              })
            }
          >
            <X className="size-4" />
            Wyczyść
          </Button>
        ) : null}
      </form>

      {/* Result count + sort */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {totalLabel}
        </p>
        <label className="flex items-center gap-2 text-sm">
          <SlidersHorizontal className="size-4 text-muted-foreground" />
          <span className="sr-only">Sortuj</span>
          <Select
            value={activeSort}
            onChange={(event) => apply({ sort: event.target.value || null })}
            className="h-9 w-52"
          >
            <option value="">Domyślne</option>
            {PRODUCT_SORTS.map((sort) => (
              <option key={sort} value={sort}>
                {SORT_LABELS[sort]}
              </option>
            ))}
          </Select>
        </label>
      </div>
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
