import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { CheckoutForm } from "@/components/shop/checkout-form";
import type { CartView } from "@/lib/db/types";

const apiPost = vi.fn();
const refresh = vi.fn();

vi.mock("@/lib/shop/api-client", async () => {
  const actual = await vi.importActual<typeof import("@/lib/shop/api-client")>(
    "@/lib/shop/api-client",
  );
  return { ...actual, api: { ...actual.api, post: (...args: unknown[]) => apiPost(...args) } };
});

const cart: CartView = {
  id: "cart-1",
  items: [
    {
      id: "line-1",
      productId: "prd_001",
      quantity: 2,
      name: "Worek bokserski Super 160 x 40 cm 50 kg",
      unitPrice: 34_900,
      lineTotal: 69_800,
      image: "/products/worki-bokserskie-1.svg",
      sku: "RS-WBX-001",
      href: "/sklep/worek",
      isEstimate: false,
      stock: 24,
    },
  ],
  summary: {
    itemsCount: 2,
    subtotal: 69_800,
    shippingCost: 0,
    total: 69_800,
    hasEstimates: false,
  },
  warnings: [],
};

vi.mock("@/lib/cart/context", () => ({
  useCart: () => ({ cart, loading: false, refresh }),
}));

/** Fill everything the customer must provide, leaving billing untouched. */
async function fillRequiredFields(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText(/^Imię/), "Marek");
  await user.type(screen.getByLabelText(/^Nazwisko/), "Nowak");
  await user.type(screen.getByLabelText(/^E-mail/), "marek@example.com");
  await user.type(screen.getByLabelText(/^Telefon/), "601202303");
  await user.type(screen.getByLabelText(/^Ulica i numer/), "Sportowa 12/4");
  await user.type(screen.getByLabelText(/^Kod pocztowy/), "45-064");
  await user.type(screen.getByLabelText(/^Miejscowość/), "Opole");
}

const submit = (user: ReturnType<typeof userEvent.setup>) =>
  user.click(screen.getByRole("button", { name: /Złóż zamówienie/ }));

beforeEach(() => {
  apiPost.mockResolvedValue({ data: { id: "ord_1" } });
});

describe("CheckoutForm", () => {
  /**
   * Regression: the form seeds `billingAddress` with empty strings. When the
   * schema validated those unconditionally, every checkout with "same as
   * shipping" ticked failed — and because the billing fieldset is hidden in
   * that mode, the errors were invisible and the button did nothing at all.
   */
  it("submits with billing left blank when it matches shipping", async () => {
    const user = userEvent.setup();
    render(<CheckoutForm user={null} />);

    await fillRequiredFields(user);
    await submit(user);

    await waitFor(() => expect(apiPost).toHaveBeenCalledTimes(1));

    const [path, payload] = apiPost.mock.calls[0] as [string, Record<string, unknown>];
    expect(path).toBe("/api/orders");
    expect(payload.billingAddress).toBeUndefined();
    expect(payload).not.toHaveProperty("billingSameAsShipping");
    expect(payload.customer).toMatchObject({ email: "marek@example.com" });
  });

  it("requires the billing address once the customer unticks the box", async () => {
    const user = userEvent.setup();
    render(<CheckoutForm user={null} />);

    await fillRequiredFields(user);
    await user.click(
      screen.getByLabelText(/Adres do faktury taki sam jak adres dostawy/),
    );
    await submit(user);

    await waitFor(() =>
      expect(screen.getAllByText(/jest wymagane|Kod pocztowy w formacie/).length)
        .toBeGreaterThan(0),
    );
    expect(apiPost).not.toHaveBeenCalled();
  });

  it("goes through once the separate billing address is filled in", async () => {
    const user = userEvent.setup();
    render(<CheckoutForm user={null} />);

    await fillRequiredFields(user);
    await user.click(
      screen.getByLabelText(/Adres do faktury taki sam jak adres dostawy/),
    );

    const billing = screen.getAllByLabelText(/^Ulica i numer/)[1];
    await user.type(billing, "Fakturowa 1");
    await user.type(screen.getAllByLabelText(/^Kod pocztowy/)[1], "00-001");
    await user.type(screen.getAllByLabelText(/^Miejscowość/)[1], "Warszawa");

    await submit(user);

    await waitFor(() => expect(apiPost).toHaveBeenCalledTimes(1));
    const [, payload] = apiPost.mock.calls[0] as [string, Record<string, unknown>];
    expect(payload.billingAddress).toMatchObject({ city: "Warszawa" });
  });

  /**
   * The second half of the same bug: any validation failure must produce
   * something the customer can actually see, even when the offending field is
   * not on screen.
   */
  it("shows a form-level message when validation fails", async () => {
    const user = userEvent.setup();
    render(<CheckoutForm user={null} />);

    await submit(user);

    await waitFor(() =>
      expect(
        screen.getByText(/Nie wszystkie wymagane pola są poprawnie wypełnione/),
      ).toBeInTheDocument(),
    );
    expect(apiPost).not.toHaveBeenCalled();
  });

  it("surfaces a server-side field error on the right input", async () => {
    const { ApiClientError } = await import("@/lib/shop/api-client");
    apiPost.mockRejectedValue(
      new ApiClientError("VALIDATION_ERROR", "Błąd walidacji", 400, {
        "customer.email": "Ten adres jest zablokowany.",
      }),
    );

    const user = userEvent.setup();
    render(<CheckoutForm user={null} />);

    await fillRequiredFields(user);
    await submit(user);

    await waitFor(() =>
      expect(screen.getByText("Ten adres jest zablokowany.")).toBeInTheDocument(),
    );
  });

  it("prefills the contact details of a signed-in customer", () => {
    render(
      <CheckoutForm
        user={{
          id: "usr_1",
          email: "jan@example.com",
          firstName: "Jan",
          lastName: "Testowy",
          phone: "600100200",
          createdAt: "2026-01-15T10:12:00.000Z",
        }}
      />,
    );

    expect(screen.getByLabelText(/^Imię/)).toHaveValue("Jan");
    expect(screen.getByLabelText(/^E-mail/)).toHaveValue("jan@example.com");
    expect(screen.queryByText(/Zamawiasz jako gość/)).not.toBeInTheDocument();
  });

  it("offers a guest the chance to sign in first", () => {
    render(<CheckoutForm user={null} />);
    expect(screen.getByText(/Zamawiasz jako gość/)).toBeInTheDocument();
  });
});
