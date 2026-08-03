"use client";

/* -------------------------------------------------------------------------- */
/*  Cart — React context                                                      */
/*                                                                            */
/*  A thin client over `/api/cart`. The server owns the cart (cookie `rs_cart` */
/*  for guests, the account cart once signed in); this context caches the last */
/*  view, applies an optimistic update on mutation and re-syncs from the       */
/*  authoritative cart the server returns.                                     */
/*                                                                            */
/*  Mounted once in the [lang] layout, so the header badge, the cart sheet and */
/*  the /koszyk page all read the same instance.                              */
/* -------------------------------------------------------------------------- */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

import type { CartView } from "@/lib/db/types";
import { api, errorMessage } from "@/lib/shop/api-client";
import { EMPTY_CART, summarizeLines } from "@/lib/shop/cart-summary";
import type { AddCustomCartItemInput } from "@/lib/validation/configurations";

import { readCartCountCookie } from "./cart-count-cookie";

type CartContextValue = {
  cart: CartView;
  /** True until the first `/api/cart` response lands. */
  loading: boolean;
  /** True while a mutation is in flight. */
  pending: boolean;
  /** Last mutation error, in Polish. Cleared by the next successful call. */
  error: string | null;
  clearError: () => void;
  addProduct: (productId: string, quantity?: number) => Promise<void>;
  /**
   * Add a made-to-order line from a configurator. Only the state travels — the
   * server re-derives the name, the summary and the price estimate from it.
   */
  addCustom: (input: AddCustomCartItemInput) => Promise<void>;
  setQuantity: (itemId: string, quantity: number) => Promise<void>;
  removeItem: (itemId: string) => Promise<void>;
  clearCart: () => Promise<void>;
  /** Re-read from the server, e.g. after login or checkout. */
  refresh: () => Promise<void>;
  /**
   * Item count for the header badge. Before the first response lands this is
   * the `rs_cart_count` cookie hint, so the badge paints on the first client
   * render instead of after a round trip; afterwards it is the real count.
   */
  itemsCount: number;
  /** Cart sheet visibility — exposed so "add to cart" flows can open it. */
  isOpen: boolean;
  setOpen: (open: boolean) => void;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartView>(EMPTY_CART);
  const [loading, setLoading] = useState(true);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isOpen, setOpen] = useState(false);

  // Monotonic id so a slow response can never overwrite a newer one.
  const requestId = useRef(0);

  // Read on the client only. `useSyncExternalStore` is what makes that legal
  // during hydration: the server snapshot is 0, matching the server-rendered
  // markup, and React re-reads the real value straight after hydrating.
  const countHint = useSyncExternalStore(
    subscribeToNothing,
    readCartCountCookie,
    () => 0,
  );

  const applyServerCart = useCallback((next: CartView, id: number) => {
    if (id < requestId.current) return;
    setCart(next);
  }, []);

  const refresh = useCallback(async () => {
    const id = (requestId.current += 1);
    try {
      const { data } = await api.get<CartView>("/api/cart");
      applyServerCart(data, id);
    } catch (caught) {
      setError(errorMessage(caught));
    } finally {
      setLoading(false);
    }
  }, [applyServerCart]);

  // The cart hangs off an httpOnly cookie. Reading it in the shared [lang]
  // layout would opt every page — the static homepage included — into dynamic
  // rendering, so it is fetched once after mount instead. Server and client
  // both render the empty cart first, which keeps hydration clean.
  //
  useEffect(() => {
    // The rule cannot see that `refresh` only sets state in an async
    // continuation, after the fetch resolves — never in the effect body.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void refresh();
  }, [refresh]);

  /**
   * Run a mutation with an optimistic local update. The server answers with the
   * authoritative cart, so a rejected change (stock ran out, product withdrawn)
   * corrects itself; only the message needs surfacing here.
   */
  const mutate = useCallback(
    async (
      optimistic: (current: CartView) => CartView,
      call: () => Promise<CartView>,
    ) => {
      const id = (requestId.current += 1);
      // `cart` is a dependency, so this closure always holds the cart as it was
      // when the user acted — exactly what a rollback needs.
      const previous = cart;

      setCart(optimistic(previous));
      setPending(true);
      setError(null);

      try {
        applyServerCart(await call(), id);
      } catch (caught) {
        setCart(previous);
        setError(errorMessage(caught));
      } finally {
        setPending(false);
      }
    },
    [cart, applyServerCart],
  );

  const addProduct = useCallback(
    async (productId: string, quantity = 1) => {
      await mutate(
        // The line's price and name are unknown until the server replies, so
        // nothing is previewed here — the response arrives in one round trip.
        (current) => current,
        async () => {
          const { data } = await api.post<CartView>("/api/cart/items", {
            productId,
            quantity,
          });
          return data;
        },
      );
    },
    [mutate],
  );

  const addCustom = useCallback(
    async (input: AddCustomCartItemInput) => {
      await mutate(
        (current) => current,
        async () => {
          const { data } = await api.post<CartView>(
            "/api/cart/custom-items",
            input,
          );
          return data;
        },
      );
    },
    [mutate],
  );

  const setQuantity = useCallback(
    async (itemId: string, quantity: number) => {
      await mutate(
        (current) => withLineQuantity(current, itemId, quantity),
        async () => {
          const { data } = await api.patch<CartView>(
            `/api/cart/items/${itemId}`,
            { quantity },
          );
          return data;
        },
      );
    },
    [mutate],
  );

  const removeItem = useCallback(
    async (itemId: string) => {
      await mutate(
        (current) => withLineQuantity(current, itemId, 0),
        async () => {
          const { data } = await api.delete<CartView>(
            `/api/cart/items/${itemId}`,
          );
          return data;
        },
      );
    },
    [mutate],
  );

  const clearCart = useCallback(async () => {
    await mutate(
      (current) => ({ ...current, items: [], summary: EMPTY_CART.summary }),
      async () => {
        const { data } = await api.delete<CartView>("/api/cart");
        return data;
      },
    );
  }, [mutate]);

  const clearError = useCallback(() => setError(null), []);

  const value = useMemo<CartContextValue>(
    () => ({
      cart,
      loading,
      pending,
      error,
      clearError,
      addProduct,
      addCustom,
      setQuantity,
      removeItem,
      clearCart,
      refresh,
      itemsCount: loading ? countHint : cart.summary.itemsCount,
      isOpen,
      setOpen,
    }),
    [
      cart,
      countHint,
      loading,
      pending,
      error,
      clearError,
      addProduct,
      addCustom,
      setQuantity,
      removeItem,
      clearCart,
      refresh,
      isOpen,
    ],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

/**
 * The cookie is only ever written by a server response, and every one of those
 * is followed by a state update here — so there is nothing to subscribe to.
 */
function subscribeToNothing(): () => void {
  return () => {};
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used inside <CartProvider>.");
  }
  return context;
}

/* -------------------------------------------------------------------------- */
/*  Optimistic helpers                                                        */
/* -------------------------------------------------------------------------- */

/**
 * Local preview of a quantity change: recompute the affected line and the
 * summary so the UI reacts immediately. Shipping uses the same rule as the
 * server, so the preview does not flicker when the response lands.
 */
function withLineQuantity(
  cart: CartView,
  itemId: string,
  quantity: number,
): CartView {
  const items =
    quantity <= 0
      ? cart.items.filter((line) => line.id !== itemId)
      : cart.items.map((line) =>
          line.id === itemId
            ? { ...line, quantity, lineTotal: line.unitPrice * quantity }
            : line,
        );

  return { ...cart, items, summary: summarizeLines(items) };
}
