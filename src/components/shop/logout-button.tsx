"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useCart } from "@/lib/cart/context";
import { useLocaleHref } from "@/lib/i18n/use-locale";
import { api } from "@/lib/shop/api-client";

export function LogoutButton() {
  const router = useRouter();
  const localeHref = useLocaleHref();
  const { refresh } = useCart();
  const [pending, setPending] = useState(false);

  const handleLogout = async () => {
    setPending(true);
    try {
      await api.post("/api/auth/logout");
      // The account cart is no longer readable as a guest — drop it from the
      // header badge rather than showing a cart that is not there.
      await refresh();
      router.push(localeHref("/"));
      router.refresh();
    } finally {
      setPending(false);
    }
  };

  return (
    <Button
      type="button"
      variant="outline"
      disabled={pending}
      onClick={() => void handleLogout()}
    >
      <LogOut className="size-4" />
      {pending ? "Wylogowywanie…" : "Wyloguj się"}
    </Button>
  );
}
