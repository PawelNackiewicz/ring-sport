/* -------------------------------------------------------------------------- */
/*  Order summary                                                             */
/*                                                                            */
/*  Shared by the checkout confirmation and the account order detail, so an    */
/*  order always reads the same wherever it is shown. Server Component.        */
/* -------------------------------------------------------------------------- */

import { ProductImage } from "@/components/shared/product-image";
import { Badge } from "@/components/ui/badge";
import type { Order, OrderStatus, PaymentMethod } from "@/lib/db/types";
import { formatPrice } from "@/lib/shop/money";

const STATUS_LABELS: Record<OrderStatus, string> = {
  pending: "Oczekuje na płatność",
  paid: "Opłacone",
  cancelled: "Anulowane",
};

const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  card: "Karta płatnicza",
  transfer: "Przelew tradycyjny",
  cod: "Za pobraniem",
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return (
    <Badge variant={status === "paid" ? "default" : "outline"}>
      {STATUS_LABELS[status]}
    </Badge>
  );
}

/** `28.07.2026, 16:47` */
export function formatOrderDate(iso: string): string {
  return new Intl.DateTimeFormat("pl-PL", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(new Date(iso));
}

export function OrderSummary({ order }: { order: Order }) {
  const address = order.shippingAddress;
  const billing = order.billingAddress;
  const sameAddress =
    billing.street === address.street &&
    billing.postalCode === address.postalCode &&
    billing.city === address.city &&
    billing.country === address.country;

  return (
    <div className="grid gap-8 lg:grid-cols-[1.6fr_1fr] lg:items-start">
      {/* Items */}
      <div className="flex flex-col gap-4">
        <ul className="flex flex-col divide-y divide-border overflow-hidden rounded-xl border border-border">
          {order.items.map((item, index) => (
            <li key={`${item.productId}-${index}`} className="flex gap-4 p-4">
              <ProductImage
                src={item.image}
                alt={item.name}
                sizes="100px"
                className="aspect-[4/3] w-24 shrink-0 rounded-lg border border-border"
              />
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="font-medium">{item.name}</span>
                {item.variantLabel ? (
                  <span className="text-sm text-muted-foreground">
                    {item.variantLabel}
                  </span>
                ) : null}
                <span className="font-mono text-xs text-muted-foreground">
                  {item.sku}
                </span>
                <span className="text-sm text-muted-foreground">
                  {item.quantity} × {formatPrice(item.unitPrice)}
                </span>
                {item.isEstimate ? (
                  <span className="text-xs text-muted-foreground">
                    wycena wstępna
                  </span>
                ) : null}
              </div>
              <span className="shrink-0 font-display text-lg font-semibold">
                {formatPrice(item.lineTotal)}
              </span>
            </li>
          ))}
        </ul>

        {order.notes ? (
          <div className="rounded-xl border border-border p-4">
            <h3 className="mb-1 text-sm font-medium">Uwagi do zamówienia</h3>
            <p className="text-sm text-muted-foreground">{order.notes}</p>
          </div>
        ) : null}
      </div>

      {/* Meta */}
      <aside className="flex flex-col gap-5 rounded-xl border border-border bg-card/40 p-6">
        <dl className="flex flex-col gap-2 text-sm">
          <div className="flex justify-between gap-3">
            <dt className="text-muted-foreground">Produkty</dt>
            <dd>{formatPrice(order.subtotal)}</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-muted-foreground">Dostawa</dt>
            <dd>
              {order.shippingCost === 0
                ? "gratis"
                : formatPrice(order.shippingCost)}
            </dd>
          </div>
          <div className="mt-2 flex items-baseline justify-between gap-3 border-t border-border pt-3">
            <dt className="font-medium">Razem</dt>
            <dd className="font-display text-xl font-bold">
              {formatPrice(order.total)}
            </dd>
          </div>
        </dl>

        {order.hasEstimates ? (
          <p className="text-xs leading-relaxed text-muted-foreground">
            Zamówienie zawiera produkty wyceniane indywidualnie — kwota jest
            wstępna, ostateczną ofertę potwierdzimy po kontakcie.
          </p>
        ) : null}

        <div className="flex flex-col gap-1.5 border-t border-border pt-4 text-sm">
          <h3 className="font-medium">Płatność</h3>
          <p className="text-muted-foreground">
            {PAYMENT_LABELS[order.paymentMethod]}
          </p>
        </div>

        <div className="flex flex-col gap-1.5 border-t border-border pt-4 text-sm">
          <h3 className="font-medium">Dane zamawiającego</h3>
          <p className="text-muted-foreground">
            {order.customer.firstName} {order.customer.lastName}
            {order.customer.company ? (
              <>
                <br />
                {order.customer.company}
              </>
            ) : null}
            <br />
            {order.customer.email}
            <br />
            {order.customer.phone}
          </p>
        </div>

        <div className="flex flex-col gap-1.5 border-t border-border pt-4 text-sm">
          <h3 className="font-medium">Adres dostawy</h3>
          <p className="text-muted-foreground">
            {address.street}
            <br />
            {address.postalCode} {address.city}
            <br />
            {address.country}
          </p>
        </div>

        {!sameAddress ? (
          <div className="flex flex-col gap-1.5 border-t border-border pt-4 text-sm">
            <h3 className="font-medium">Adres do faktury</h3>
            <p className="text-muted-foreground">
              {billing.street}
              <br />
              {billing.postalCode} {billing.city}
              <br />
              {billing.country}
            </p>
          </div>
        ) : null}
      </aside>
    </div>
  );
}
