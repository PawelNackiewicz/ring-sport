import { NextResponse, type NextRequest } from "next/server";

import {
  defaultLocale,
  isLocale,
  localeFromPathname,
  localeHref,
  locales,
} from "@/lib/i18n/config";

/**
 * Next.js 16 renamed Middleware to Proxy (same functionality).
 * Runs before the request completes and does two things:
 *   1. redirects a path with no locale prefix to the best-matching locale,
 *   2. keeps signed-out visitors out of `/konto/**`.
 *
 * No data fetching happens here. In particular the session cookie is only
 * checked for PRESENCE — verifying the JWT belongs in the request itself, so
 * `konto/layout.tsx` re-checks the session properly. This is a redirect for
 * the common case, not the authorization boundary.
 */

/** Name of the access-token cookie; mirrors `lib/auth/cookies.ts`. */
const ACCESS_COOKIE = "rs_access";

/** Path prefixes (after the locale) that require a session. */
const PROTECTED_PREFIXES = ["/konto"];

/** Parse `Accept-Language` and return the best supported locale. */
function detectLocale(request: NextRequest): string {
  const header = request.headers.get("accept-language");
  if (!header) return defaultLocale;

  const ranked = header
    .split(",")
    .map((part) => {
      const [tag, q] = part.trim().split(";q=");
      return { tag: tag.split("-")[0].toLowerCase(), q: q ? Number(q) : 1 };
    })
    .sort((a, b) => b.q - a.q);

  for (const { tag } of ranked) {
    if (isLocale(tag)) return tag;
  }
  return defaultLocale;
}

/** Strip the leading `/xx` locale segment, e.g. `/pl/konto` → `/konto`. */
function pathWithoutLocale(pathname: string): string {
  const segments = pathname.split("/");
  if (isLocale(segments[1])) {
    const rest = `/${segments.slice(2).join("/")}`;
    return rest === "/" ? "/" : rest.replace(/\/$/, "");
  }
  return pathname;
}

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  const hasLocale = locales.some(
    (locale) => pathname === `/${locale}` || pathname.startsWith(`/${locale}/`),
  );

  if (!hasLocale) {
    const locale = detectLocale(request);
    request.nextUrl.pathname =
      pathname === "/" ? `/${locale}` : `/${locale}${pathname}`;
    return NextResponse.redirect(request.nextUrl);
  }

  const route = pathWithoutLocale(pathname);
  const isProtected = PROTECTED_PREFIXES.some(
    (prefix) => route === prefix || route.startsWith(`${prefix}/`),
  );

  if (isProtected && !request.cookies.has(ACCESS_COOKIE)) {
    const locale = localeFromPathname(pathname);
    const target = request.nextUrl.clone();
    target.search = "";
    target.pathname = localeHref(locale, "/logowanie");
    // Come back to where they were headed once signed in.
    target.searchParams.set("redirect", `${route}${search}`);
    return NextResponse.redirect(target);
  }
}

export const config = {
  // Skip Next internals, API routes and any file with an extension (e.g. .ico, .png).
  matcher: ["/((?!_next|api|.*\\..*).*)"],
};
