"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { forwardRef, type ComponentPropsWithoutRef } from "react";

import { localeFromPathname, localeHref } from "@/lib/i18n/config";

type LocaleLinkProps = Omit<ComponentPropsWithoutRef<typeof Link>, "href"> & {
  href: string;
};

/**
 * Drop-in replacement for `next/link` that prefixes internal hrefs with the
 * active locale (read from the current pathname). Anchors, `mailto:`/`tel:`
 * and external hrefs pass through untouched. Forwards its ref so it keeps
 * working as a Radix `Slot` child (e.g. `<Button asChild><LocaleLink/></Button>`).
 */
export const LocaleLink = forwardRef<HTMLAnchorElement, LocaleLinkProps>(
  function LocaleLink({ href, ...props }, ref) {
    const lang = localeFromPathname(usePathname());
    return <Link ref={ref} href={localeHref(lang, href)} {...props} />;
  },
);
