"use client";

/* -------------------------------------------------------------------------- */
/*  Cart — React context                                                      */
/*                                                                            */
/*  Client-side cart persisted in localStorage. Mounted once in the [lang]    */
/*  layout so the header badge, the cart sheet and the configurator all talk  */
/*  to the same instance.                                                     */
/* -------------------------------------------------------------------------- */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useState,
} from "react";

import type { CartItem } from "./types";

const STORAGE_KEY = "ring-sport:cart:v1";

type CartContextValue = {
  items: CartItem[];
  /** Total number of units across all line items. */
  itemCount: number;
  /** Sum of priced lines (estimates included), PLN. */
  subtotal: number;
  /** True when any line is an estimate or priced on request. */
  hasIndicativePricing: boolean;
  addItem: (item: CartItem) => void;
  removeItem: (id: string) => void;
  setQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  /** Cart sheet visibility — exposed so "add to cart" flows can open it. */
  isOpen: boolean;
  setOpen: (open: boolean) => void;
};

const CartContext = createContext<CartContextValue | null>(null);

function readStoredItems(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as CartItem[]) : [];
  } catch {
    return [];
  }
}

type CartState = {
  items: CartItem[];
  // localStorage is read after mount so server and client render the same
  // (empty) cart; `hydrated` gates writes so we never clobber a stored cart.
  hydrated: boolean;
};

type CartAction =
  | { type: "hydrate"; items: CartItem[] }
  | { type: "add"; item: CartItem }
  | { type: "remove"; id: string }
  | { type: "setQuantity"; id: string; quantity: number }
  | { type: "clear" };

function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case "hydrate":
      return { items: action.items, hydrated: true };
    case "add": {
      // Identical catalog products merge into one line; configured products
      // (with a `configuration` payload) always get their own line.
      const existing = action.item.configuration
        ? undefined
        : state.items.find(
            (line) =>
              line.productId === action.item.productId && !line.configuration,
          );
      if (!existing) return { ...state, items: [...state.items, action.item] };
      return {
        ...state,
        items: state.items.map((line) =>
          line.id === existing.id
            ? { ...line, quantity: line.quantity + action.item.quantity }
            : line,
        ),
      };
    }
    case "remove":
      return {
        ...state,
        items: state.items.filter((line) => line.id !== action.id),
      };
    case "setQuantity":
      return {
        ...state,
        items:
          action.quantity < 1
            ? state.items.filter((line) => line.id !== action.id)
            : state.items.map((line) =>
                line.id === action.id
                  ? { ...line, quantity: action.quantity }
                  : line,
              ),
      };
    case "clear":
      return { ...state, items: [] };
  }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(cartReducer, {
    items: [],
    hydrated: false,
  });
  const [isOpen, setOpen] = useState(false);

  useEffect(() => {
    dispatch({ type: "hydrate", items: readStoredItems() });
  }, []);

  useEffect(() => {
    if (!state.hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state.items));
    } catch {
      // Storage full or blocked — the cart still works for the session.
    }
  }, [state.items, state.hydrated]);

  const addItem = useCallback(
    (item: CartItem) => dispatch({ type: "add", item }),
    [],
  );
  const removeItem = useCallback(
    (id: string) => dispatch({ type: "remove", id }),
    [],
  );
  const setQuantity = useCallback(
    (id: string, quantity: number) =>
      dispatch({ type: "setQuantity", id, quantity }),
    [],
  );
  const clearCart = useCallback(() => dispatch({ type: "clear" }), []);

  const value = useMemo<CartContextValue>(() => {
    const { items } = state;
    const itemCount = items.reduce((sum, line) => sum + line.quantity, 0);
    const subtotal = items.reduce(
      (sum, line) => sum + (line.unitPrice ?? 0) * line.quantity,
      0,
    );
    const hasIndicativePricing = items.some(
      (line) => line.isEstimate || line.unitPrice === null,
    );
    return {
      items,
      itemCount,
      subtotal,
      hasIndicativePricing,
      addItem,
      removeItem,
      setQuantity,
      clearCart,
      isOpen,
      setOpen,
    };
  }, [state, addItem, removeItem, setQuantity, clearCart, isOpen]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used inside <CartProvider>.");
  }
  return context;
}
