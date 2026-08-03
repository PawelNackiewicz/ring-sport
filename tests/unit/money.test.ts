import { describe, expect, it } from "vitest";

import { formatPln, formatPrice, toGrosze } from "@/lib/shop/money";

import { normalizePrice as normalize } from "../setup/format";

describe("formatPrice", () => {
  it("always shows two decimals", () => {
    expect(normalize(formatPrice(34900))).toBe("349,00 zł");
    expect(normalize(formatPrice(49400))).toBe("494,00 zł");
  });

  it("keeps the grosze that are there", () => {
    expect(normalize(formatPrice(34999))).toBe("349,99 zł");
    expect(normalize(formatPrice(1))).toBe("0,01 zł");
  });

  it("formats an empty cart as zero rather than blank", () => {
    expect(normalize(formatPrice(0))).toBe("0,00 zł");
  });

  // pl-PL uses "min2" grouping: four-digit amounts are NOT grouped, five-digit
  // ones are. Pinned here so a locale/ICU change shows up as a failing test.
  it("groups thousands the Polish way", () => {
    expect(normalize(formatPrice(189_900))).toBe("1899,00 zł");
    expect(normalize(formatPrice(1_899_900))).toBe("18 999,00 zł");
  });
});

describe("toGrosze", () => {
  it("converts whole złoty", () => {
    expect(toGrosze(349)).toBe(34900);
    expect(toGrosze(0)).toBe(0);
  });

  it("rounds rather than truncating, so a estimate never loses a grosz", () => {
    expect(toGrosze(0.1 + 0.2)).toBe(30);
    expect(toGrosze(12.345)).toBe(1235);
  });

  it("round-trips through formatPrice", () => {
    expect(normalize(formatPrice(toGrosze(24_000)))).toBe("24 000,00 zł");
  });
});

describe("formatPln", () => {
  it("drops decimals — configurator estimates are whole złoty", () => {
    expect(normalize(formatPln(24_000))).toBe("24 000 zł");
  });
});
