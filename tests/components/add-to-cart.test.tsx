import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { AddToCart } from "@/components/shop/add-to-cart";

const addProduct = vi.fn();
const setOpen = vi.fn();
let cartError: string | null = null;
let pending = false;

vi.mock("@/lib/cart/context", () => ({
  useCart: () => ({ addProduct, setOpen, pending, error: cartError }),
}));

beforeEach(() => {
  addProduct.mockResolvedValue(undefined);
  cartError = null;
  pending = false;
});

// Unconditional, so a test that fails while timers are faked cannot take the
// rest of the file down with it.
afterEach(() => {
  vi.useRealTimers();
});

const addButton = () => screen.getByRole("button", { name: /Dodaj do koszyka|Dodano/ });

describe("AddToCart", () => {
  it("adds one unit by default", async () => {
    const user = userEvent.setup();
    render(<AddToCart productId="prd_001" stock={24} />);

    await user.click(addButton());

    expect(addProduct).toHaveBeenCalledWith("prd_001", 1);
  });

  it("adds the quantity chosen with the stepper", async () => {
    const user = userEvent.setup();
    render(<AddToCart productId="prd_001" stock={24} />);

    await user.click(screen.getByRole("button", { name: "Zwiększ ilość" }));
    await user.click(screen.getByRole("button", { name: "Zwiększ ilość" }));
    await user.click(addButton());

    expect(addProduct).toHaveBeenCalledWith("prd_001", 3);
  });

  it("never goes below one", async () => {
    const user = userEvent.setup();
    render(<AddToCart productId="prd_001" stock={24} />);

    expect(screen.getByRole("button", { name: "Zmniejsz ilość" })).toBeDisabled();
    await user.click(addButton());

    expect(addProduct).toHaveBeenCalledWith("prd_001", 1);
  });

  it("stops the stepper at the available stock", async () => {
    const user = userEvent.setup();
    render(<AddToCart productId="prd_001" stock={2} />);

    const increase = screen.getByRole("button", { name: "Zwiększ ilość" });
    await user.click(increase);

    expect(screen.getByLabelText("Ilość")).toHaveTextContent("2");
    expect(increase).toBeDisabled();
  });

  it("opens the cart sheet as confirmation", async () => {
    const user = userEvent.setup();
    render(<AddToCart productId="prd_001" stock={24} />);

    await user.click(addButton());

    await waitFor(() => expect(setOpen).toHaveBeenCalledWith(true));
  });

  /**
   * Regression: `added` was set and never cleared, so the button stayed on
   * "Dodano do koszyka" forever and a second add gave no feedback at all.
   */
  it("returns to the normal label after the confirmation", async () => {
    vi.useFakeTimers();
    render(<AddToCart productId="prd_001" stock={24} />);

    // `fireEvent` rather than `userEvent` here: userEvent waits on real timers
    // between synthetic events and deadlocks once the clock is faked.
    await act(async () => {
      fireEvent.click(addButton());
    });
    expect(screen.getByText(/Dodano do koszyka/)).toBeInTheDocument();

    await act(async () => {
      vi.advanceTimersByTime(3000);
    });

    expect(screen.getByText(/Dodaj do koszyka/)).toBeInTheDocument();
    expect(screen.queryByText(/Dodano do koszyka/)).not.toBeInTheDocument();
  });

  it("shows the cart error instead of a false confirmation", async () => {
    cartError = "Mamy tylko 2 szt.";
    const user = userEvent.setup();
    render(<AddToCart productId="prd_001" stock={24} />);

    await user.click(addButton());

    expect(await screen.findByRole("alert")).toHaveTextContent("Mamy tylko 2 szt.");
    expect(screen.queryByText(/Dodano do koszyka/)).not.toBeInTheDocument();
  });

  it("offers contact instead of a dead button when out of stock", () => {
    render(<AddToCart productId="prd_001" stock={0} />);

    expect(screen.queryByRole("button", { name: /Dodaj do koszyka/ })).not.toBeInTheDocument();
    expect(screen.getByText(/chwilowo niedostępny/)).toBeInTheDocument();
  });

  it("disables the button while a mutation is in flight", () => {
    pending = true;
    render(<AddToCart productId="prd_001" stock={24} />);

    expect(screen.getByRole("button", { name: /Dodawanie/ })).toBeDisabled();
  });
});
