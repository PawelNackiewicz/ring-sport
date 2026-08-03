"use client";

import { usePathname } from "next/navigation";
import { Package, User } from "lucide-react";

import { LocaleLink as Link } from "@/components/shared/locale-link";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/konto", label: "Dane konta", icon: User, exact: true },
  { href: "/konto/zamowienia", label: "Zamówienia", icon: Package, exact: false },
];

export function AccountNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="Nawigacja konta" className="flex flex-wrap gap-2">
      {LINKS.map((link) => {
        const Icon = link.icon;
        // The pathname carries a locale prefix; match on the suffix instead.
        const active = link.exact
          ? pathname.endsWith(link.href)
          : pathname.includes(link.href);

        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "inline-flex items-center gap-2 rounded-md border px-3 py-2 text-sm font-medium transition-colors",
              active
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border text-muted-foreground hover:border-primary/50 hover:text-foreground",
            )}
          >
            <Icon className="size-4" />
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
