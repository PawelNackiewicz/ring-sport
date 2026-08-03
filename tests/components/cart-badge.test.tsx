import { render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { CartButton } from "@/components/shop/cart-button";
import { CartProvider } from "@/lib/cart/context";
import type { CartView } from "@/lib/db/types";

function cartWith(itemsCount: number): CartView {
  return {
    id: "cart-1",
    items: [],
    summary: {
      itemsCount,
      subtotal: 0,
      shippingCost: 0,
      total: 0,
      hasEstimates: false,
    },
    warnings: [],
  };
}

/** A fetch that never settles, so the pre-response state can be asserted on. */
function pendingFetch() {
  return vi.fn(() => new Promise<Response>(() => {}));
}

function resolvingFetch(cart: CartView) {
  return vi.fn(async () =>
    new Response(JSON.stringify({ data: cart }), {
      status: 200,
      headers: { "content-type": "application/json" },
    }),
  );
}

const renderBadge = () =>
  render(
    <CartProvider>
      <CartButton />
    </CartProvider>,
  );

const badge = () => screen.getByRole("button", { name: /^Koszyk/ });

describe("cart badge", () => {
  /**
   * The whole point of `rs_cart_count`: the badge paints from the cookie on the
   * first client render instead of popping in after `/api/cart` answers.
   */
  it("shows the count from the cookie before the cart request resolves", async () => {
    document.cookie = "rs_cart_count=3; path=/";
    vi.stubGlobal("fetch", pendingFetch());

    renderBadge();

    await waitFor(() => expect(badge()).toHaveAccessibleName("Koszyk, 3 szt."));
    expect(screen.getByText("3")).toBeInTheDocument();
  });

  it("shows nothing when there is no cookie", async () => {
    vi.stubGlobal("fetch", pendingFetch());

    renderBadge();

    await waitFor(() => expect(badge()).toHaveAccessibleName("Koszyk, 0 szt."));
  });

  it("lets the server response win over the cookie hint", async () => {
    document.cookie = "rs_cart_count=3; path=/";
    vi.stubGlobal("fetch", resolvingFetch(cartWith(7)));

    renderBadge();

    await waitFor(() => expect(badge()).toHaveAccessibleName("Koszyk, 7 szt."));
  });

  it("clears the badge when the server says the cart is empty", async () => {
    document.cookie = "rs_cart_count=3; path=/";
    vi.stubGlobal("fetch", resolvingFetch(cartWith(0)));

    renderBadge();

    await waitFor(() => expect(badge()).toHaveAccessibleName("Koszyk, 0 szt."));
    expect(screen.queryByText("3")).not.toBeInTheDocument();
  });

  it("ignores a malformed cookie rather than rendering NaN", async () => {
    document.cookie = "rs_cart_count=bzdura; path=/";
    vi.stubGlobal("fetch", pendingFetch());

    renderBadge();

    await waitFor(() => expect(badge()).toHaveAccessibleName("Koszyk, 0 szt."));
  });
});
