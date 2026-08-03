import type { Metadata } from "next";
import { ChevronRight, Package } from "lucide-react";

import { LocaleLink as Link } from "@/components/shared/locale-link";
import { Button } from "@/components/ui/button";
import { ShopPagination } from "@/components/shop/shop-pagination";
import {
  formatOrderDate,
  OrderStatusBadge,
} from "@/components/shop/order-summary";
import { requireAuth } from "@/lib/api/handler";
import { ordersRepo } from "@/lib/db/repositories/orders";
import { formatPrice } from "@/lib/shop/money";
import { plural } from "@/lib/shop/product-display";
import { positiveInt } from "@/lib/validation/common";

export const metadata: Metadata = {
  title: "Moje zamówienia — Ring-Sport",
  robots: { index: false },
};

const PER_PAGE = 10;

export default async function AccountOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string | string[] }>;
}) {
  const user = await requireAuth();
  const query = await searchParams;

  const page = positiveInt(1).parse(
    typeof query.page === "string" ? query.page : undefined,
  );

  const result = await ordersRepo.listByUser(user.id, page, PER_PAGE);

  if (result.items.length === 0) {
    return (
      <div className="flex flex-col items-center gap-5 rounded-xl border border-dashed border-border py-20 text-center">
        <Package className="size-10 text-muted-foreground/40" />
        <div className="flex flex-col gap-2">
          <p className="font-display text-lg font-semibold uppercase tracking-tight">
            Brak zamówień
          </p>
          <p className="max-w-85 text-sm leading-relaxed text-muted-foreground">
            Twoje zamówienia pojawią się tutaj po pierwszych zakupach.
          </p>
        </div>
        <Button asChild>
          <Link href="/sklep">Przejdź do sklepu</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <p className="text-sm text-muted-foreground">
        {result.total} {plural(result.total, "zamówienie", "zamówienia", "zamówień")}
      </p>

      <ul className="flex flex-col divide-y divide-border overflow-hidden rounded-xl border border-border">
        {result.items.map((order) => (
          <li key={order.id}>
            <Link
              href={`/konto/zamowienia/${order.id}`}
              className="flex flex-wrap items-center gap-x-6 gap-y-3 p-4 transition-colors hover:bg-card/60"
            >
              <div className="flex min-w-45 flex-col gap-1">
                <span className="font-mono font-semibold">{order.number}</span>
                <span className="text-xs text-muted-foreground">
                  {formatOrderDate(order.createdAt)}
                </span>
              </div>

              <OrderStatusBadge status={order.status} />

              <span className="text-sm text-muted-foreground">
                {order.items.length}{" "}
                {plural(order.items.length, "pozycja", "pozycje", "pozycji")}
              </span>

              <span className="ml-auto flex items-center gap-3">
                <span className="font-display text-lg font-semibold">
                  {formatPrice(order.total)}
                </span>
                <ChevronRight className="size-4 text-muted-foreground" />
              </span>
            </Link>
          </li>
        ))}
      </ul>

      <ShopPagination
        page={result.page}
        totalPages={result.totalPages}
        hrefFor={(target) =>
          target <= 1 ? "/konto/zamowienia" : `/konto/zamowienia?page=${target}`
        }
      />
    </div>
  );
}
