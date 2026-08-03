/* -------------------------------------------------------------------------- */
/*  Shop URL state                                                            */
/*                                                                            */
/*  The listing keeps all of its state in the query string, so a filtered view */
/*  is linkable, survives a refresh and works with the back button. This is    */
/*  the single place that knows how to write those parameters — the server     */
/*  reads them back with `productQuerySchema`.                                 */
/* -------------------------------------------------------------------------- */

import type { ProductQuery } from "@/lib/validation/catalog";

/** Params the listing owns. Anything else in the URL is left untouched. */
export type ShopParamKey =
  | "q"
  | "category"
  | "minPrice"
  | "maxPrice"
  | "inStock"
  | "sort"
  | "page";

export type ShopParamPatch = Partial<Record<ShopParamKey, string | null>>;

/**
 * Apply a patch to the current params.
 * `null` removes a param. Any change other than paging resets to page 1 —
 * landing on page 4 of a freshly narrowed result set is never what you want.
 */
export function patchShopParams(
  current: URLSearchParams,
  patch: ShopParamPatch,
): URLSearchParams {
  const next = new URLSearchParams(current);

  for (const [key, value] of Object.entries(patch)) {
    if (value === null || value === "") next.delete(key);
    else next.set(key, value);
  }

  if (!("page" in patch)) next.delete("page");

  return next;
}

/** `/sklep?…` for the given params, with no trailing `?` when empty. */
export function shopHref(params: URLSearchParams): string {
  const query = params.toString();
  return query ? `/sklep?${query}` : "/sklep";
}

/** True when any filter other than sorting and paging is active. */
export function hasActiveFilters(query: ProductQuery): boolean {
  return Boolean(
    query.q ||
      query.category ||
      query.minPrice !== undefined ||
      query.maxPrice !== undefined ||
      query.inStock !== undefined ||
      query.tags?.length,
  );
}
