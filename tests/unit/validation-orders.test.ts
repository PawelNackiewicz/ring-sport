import { describe, expect, it } from "vitest";

import {
  checkoutFormSchema,
  createOrderSchema,
  toCreateOrderInput,
} from "@/lib/validation/orders";

const customer = {
  firstName: "Marek",
  lastName: "Nowak",
  email: "marek@example.com",
  phone: "601 202 303",
};

const shippingAddress = {
  street: "Sportowa 12/4",
  postalCode: "45-064",
  city: "Opole",
  country: "Polska",
};

/** What react-hook-form actually holds: billing fields exist but are blank. */
const blankBilling = { street: "", postalCode: "", city: "", country: "Polska" };

const formValues = {
  customer,
  shippingAddress,
  billingAddress: blankBilling,
  billingSameAsShipping: true,
  paymentMethod: "card" as const,
  notes: "",
};

/** Error paths as dotted strings, the way the API reports them. */
const errorPaths = (result: { error?: { issues: { path: PropertyKey[] }[] } }) =>
  result.error?.issues.map((issue) => issue.path.join(".")) ?? [];

describe("checkoutFormSchema — billing address", () => {
  /**
   * Regression: the form seeds `billingAddress` with empty strings, so a schema
   * that validated it unconditionally rejected every checkout where billing
   * matched shipping — and the errors landed on a hidden fieldset, so the
   * submit button silently did nothing.
   */
  it("accepts blank billing fields when billing matches shipping", () => {
    const result = checkoutFormSchema.safeParse(formValues);
    expect(result.success).toBe(true);
  });

  it("requires a real billing address once the customer unticks the box", () => {
    const result = checkoutFormSchema.safeParse({
      ...formValues,
      billingSameAsShipping: false,
    });

    expect(result.success).toBe(false);
    expect(errorPaths(result)).toEqual([
      "billingAddress.street",
      "billingAddress.postalCode",
      "billingAddress.city",
    ]);
  });

  it("accepts a complete separate billing address", () => {
    const result = checkoutFormSchema.safeParse({
      ...formValues,
      billingSameAsShipping: false,
      billingAddress: {
        street: "Fakturowa 1",
        postalCode: "00-001",
        city: "Warszawa",
        country: "Polska",
      },
    });

    expect(result.success).toBe(true);
  });

  it("still validates the shipping address in both modes", () => {
    const result = checkoutFormSchema.safeParse({
      ...formValues,
      shippingAddress: { ...shippingAddress, postalCode: "45064" },
    });

    expect(result.success).toBe(false);
    expect(errorPaths(result)).toContain("shippingAddress.postalCode");
  });
});

describe("toCreateOrderInput", () => {
  it("drops the billing address when it matches shipping", () => {
    const parsed = checkoutFormSchema.parse(formValues);
    const payload = toCreateOrderInput(parsed);

    expect(payload.billingAddress).toBeUndefined();
    expect("billingSameAsShipping" in payload).toBe(false);
  });

  it("keeps a separate billing address", () => {
    const billingAddress = {
      street: "Fakturowa 1",
      postalCode: "00-001",
      city: "Warszawa",
      country: "Polska",
    };
    const parsed = checkoutFormSchema.parse({
      ...formValues,
      billingSameAsShipping: false,
      billingAddress,
    });

    expect(toCreateOrderInput(parsed).billingAddress).toEqual(billingAddress);
  });

  it("produces something the API schema accepts", () => {
    const payload = toCreateOrderInput(checkoutFormSchema.parse(formValues));
    expect(createOrderSchema.safeParse(payload).success).toBe(true);
  });
});

describe("createOrderSchema", () => {
  it("defaults the country so a curl caller can omit it", () => {
    const result = createOrderSchema.safeParse({
      customer,
      shippingAddress: { street: "Sportowa 1", postalCode: "45-064", city: "Opole" },
      paymentMethod: "transfer",
    });

    expect(result.success).toBe(true);
    expect(result.data?.shippingAddress.country).toBe("Polska");
  });

  it("rejects an unknown payment method", () => {
    const result = createOrderSchema.safeParse({
      customer,
      shippingAddress,
      paymentMethod: "bitcoin",
    });

    expect(result.success).toBe(false);
    expect(errorPaths(result)).toContain("paymentMethod");
  });
});
