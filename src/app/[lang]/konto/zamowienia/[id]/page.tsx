import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { LocaleLink as Link } from "@/components/shared/locale-link";
import { Button } from "@/components/ui/button";
import {
  formatOrderDate,
  OrderStatusBadge,
  OrderSummary,
} from "@/components/shop/order-summary";
import { requireAuth } from "@/lib/api/handler";
import { ordersRepo } from "@/lib/db/repositories/orders";

export const metadata: Metadata = {
  title: "Szczegóły zamówienia — Ring-Sport",
  robots: { index: false },
};

export default async function AccountOrderPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const [user, { id }] = await Promise.all([requireAuth(), params]);

  const order = await ordersRepo.findById(id);

  // 404 rather than 403 for somebody else's order, so the page never confirms
  // that the id exists.
  if (!order || order.userId !== user.id) notFound();

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <h2 className="font-mono text-xl font-semibold">{order.number}</h2>
        <OrderStatusBadge status={order.status} />
        <span className="text-sm text-muted-foreground">
          {formatOrderDate(order.createdAt)}
        </span>
      </div>

      <OrderSummary order={order} />

      <div>
        <Button asChild variant="ghost">
          <Link href="/konto/zamowienia">
            <ArrowLeft className="size-4" />
            Wróć do listy zamówień
          </Link>
        </Button>
      </div>
    </div>
  );
}
