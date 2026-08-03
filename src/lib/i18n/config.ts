/* -------------------------------------------------------------------------- */
/*  Locale configuration                                                       */
/*                                                                             */
/*  Pure / isomorphic module — safe to import from proxy (edge), Server and    */
/*  Client Components alike. Do NOT add `server-only` or React here.           */
/* -------------------------------------------------------------------------- */

export const locales = ["pl", "de", "en"] as const;
export type Locale = (typeof locales)[number];

/** Polish is the default and lives at the Storyblok root (no folder). */
export const defaultLocale: Locale = "pl";

export function isLocale(value: string | undefined): value is Locale {
  return value !== undefined && (locales as readonly string[]).includes(value);
}

/**
 * Narrow a route param to a `Locale`.
 * Next types generated `params` as `{ lang: string }`, so pages that need the
 * literal union go through here rather than casting.
 */
export function asLocale(value: string | undefined): Locale {
  return isLocale(value) ? value : defaultLocale;
}

/** First path segment as a Locale, falling back to the default. */
export function localeFromPathname(pathname: string): Locale {
  const segment = pathname.split("/")[1];
  return isLocale(segment) ? segment : defaultLocale;
}

/**
 * Prefix an internal href with the active locale.
 * - External / `mailto:` / `tel:` / pure `#anchor` hrefs are returned untouched.
 * - The query string is preserved; a trailing `#hash` is re-appended after the prefix.
 *   e.g. localeHref("de", "/sklep?category=x") -> "/de/sklep?category=x"
 *        localeHref("de", "/#kontakt")         -> "/de#kontakt"
 */
export function localeHref(lang: Locale, href: string): string {
  if (!href.startsWith("/")) return href;

  const hashIndex = href.indexOf("#");
  const path = hashIndex === -1 ? href : href.slice(0, hashIndex);
  const hash = hashIndex === -1 ? "" : href.slice(hashIndex);

  const prefixed = path === "/" ? `/${lang}` : `/${lang}${path}`;
  return `${prefixed}${hash}`;
}

/* -------------------------------------------------------------------------- */
/*  Storyblok folder-level i18n (consumed in Phase 2+)                         */
/*                                                                             */
/*  Folder convention: PL at root, DE/EN under their own folders.             */
/*  e.g. /de/blog/post-1  ->  Storyblok slug "de/blog/post-1"                 */
/*       /pl/blog/post-1  ->  Storyblok slug "blog/post-1"                    */
/* -------------------------------------------------------------------------- */

export const storyblokFolder: Record<Locale, string> = {
  pl: "",
  de: "de/",
  en: "en/",
};

/** Map a route path (without locale prefix) to its Storyblok full_slug. */
export function storyblokSlug(lang: Locale, path: string): string {
  return `${storyblokFolder[lang]}${path}`.replace(/^\/+|\/+$/g, "");
}
