"use client";

import { usePathname } from "next/navigation";

import { localeFromPathname, localeHref, type Locale } from "./config";

/**
 * The active locale, read from the pathname — the same source `LocaleLink`
 * uses, so client-side navigation stays on the language the visitor is on.
 */
export function useLocale(): Locale {
  return localeFromPathname(usePathname());
}

/**
 * Locale-prefixing counterpart to `LocaleLink` for imperative navigation
 * (`router.push`, `router.replace`), which cannot go through the component.
 */
export function useLocaleHref(): (href: string) => string {
  const locale = useLocale();
  return (href: string) => localeHref(locale, href);
}
