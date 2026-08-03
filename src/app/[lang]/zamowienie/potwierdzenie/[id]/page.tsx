import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CircleCheck, Clock } from "lucide-react";

import { Header } from "@/components/sections/header";
import { Footer } from "@/components/sections/footer";
import { Container } from "@/components/shared/container";
import { LocaleLink as Link } from "@/components/shared/locale-link";
import { Button } from "@/components/ui/button";
import {
  formatOrderDate,
  OrderStatusBadge,
  OrderSummary,
} from "@/components/shop/order-summary";
import { getSession } from "@/lib/auth/session";
import { ordersRepo } from "@/lib/db/repositories/orders";
import { company } from "@/lib/site-data";

export const metadata: Metadata = {
  title: "Potwierdzenie zamówienia — Ring-Sport",
  robots: { index: false },
};

export default async function OrderConfirmationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const order = await ordersRepo.findById(id);
  if (!order) notFound();

  // Orders placed on an account are private to it. 404 rather than 403, so the
  // page never confirms that somebody else's order id exists. Guest orders stay
  // reachable by id — that link is the only receipt the customer gets.
  if (order.userId) {
    const session = await getSession();
    if (session?.user.id !== order.userId) notFound();
  }

  const isPaid = order.status === "paid";

  return (
    <>
      <Header />
      <main className="flex-1">
        <section className="border-b border-border bg-card/30 py-12 sm:py-16">
          <Container className="flex flex-col items-start gap-5">
            <span className="grid size-14 place-items-center rounded-full border border-border bg-background">
              {isPaid ? (
                <CircleCheck className="size-7 text-primary" />
              ) : (
                <Clock className="size-7 text-primary" />
              )}
            </span>

            <div className="flex flex-col gap-3">
              <h1 className="font-display text-3xl font-bold uppercase leading-[1.05] tracking-tight sm:text-4xl">
                Dziękujemy za zamówienie
              </h1>
              <p className="max-w-2xl leading-relaxed text-muted-foreground">
                {isPaid
                  ? "Płatność została zarejestrowana. Potwierdzenie zamówienia znajdziesz poniżej."
                  : "Zamówienie zostało przyjęte i czeka na płatność. Szczegóły znajdziesz poniżej."}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
              <span className="font-mono text-lg font-semibold">
                {order.number}
              </span>
              <OrderStatusBadge status={order.status} />
              <span className="text-sm text-muted-foreground">
                {formatOrderDate(order.createdAt)}
              </span>
            </div>
          </Container>
        </section>

        <section className="py-10 sm:py-14">
          <Container className="flex flex-col gap-8">
            <OrderSummary order={order} />

            <div className="flex flex-wrap items-center gap-3 border-t border-border pt-8">
              <Button asChild>
                <Link href="/sklep">Wróć do sklepu</Link>
              </Button>
              {order.userId ? (
                <Button asChild variant="outline">
                  <Link href="/konto/zamowienia">Moje zamówienia</Link>
                </Button>
              ) : null}
              <p className="text-sm text-muted-foreground">
                Pytania do zamówienia?{" "}
                <a
                  href={company.emailHref}
                  className="font-medium text-foreground underline underline-offset-4"
                >
                  {company.email}
                </a>{" "}
                ·{" "}
                <a
                  href={company.phoneHref}
                  className="font-medium text-foreground underline underline-offset-4"
                >
                  {company.phone}
                </a>
              </p>
            </div>
          </Container>
        </section>
      </main>
      <Footer />
    </>
  );
}
