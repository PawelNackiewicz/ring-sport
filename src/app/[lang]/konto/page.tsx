import type { Metadata } from "next";

import { Separator } from "@/components/ui/separator";
import { ChangePasswordForm } from "@/components/shop/password-forms";
import { requireAuth } from "@/lib/api/handler";

export const metadata: Metadata = {
  title: "Moje konto — Ring-Sport",
  robots: { index: false },
};

export default async function AccountPage() {
  // The layout already redirected anyone without a session; this returns the
  // user without a second null check.
  const user = await requireAuth();

  const details = [
    { label: "Imię i nazwisko", value: `${user.firstName} ${user.lastName}` },
    { label: "E-mail", value: user.email },
    { label: "Telefon", value: user.phone ?? "—" },
    {
      label: "Konto założone",
      value: new Intl.DateTimeFormat("pl-PL", { dateStyle: "long" }).format(
        new Date(user.createdAt),
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-10">
      <section className="flex flex-col gap-4">
        <h2 className="font-display text-xl font-semibold uppercase tracking-tight">
          Dane konta
        </h2>
        <dl className="max-w-2xl overflow-hidden rounded-xl border border-border">
          {details.map((detail, index) => (
            <div
              key={detail.label}
              className={
                index % 2 === 0
                  ? "flex justify-between gap-4 bg-card/40 px-4 py-3"
                  : "flex justify-between gap-4 px-4 py-3"
              }
            >
              <dt className="text-sm text-muted-foreground">{detail.label}</dt>
              <dd className="text-right text-sm font-medium">{detail.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <Separator />

      <section className="flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <h2 className="font-display text-xl font-semibold uppercase tracking-tight">
            Zmiana hasła
          </h2>
          <p className="text-sm text-muted-foreground">
            Zmiana hasła wylogowuje pozostałe urządzenia.
          </p>
        </div>
        <ChangePasswordForm />
      </section>
    </div>
  );
}
