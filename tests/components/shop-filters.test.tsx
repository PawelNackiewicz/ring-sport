import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { ShopFilters } from "@/components/shop/shop-filters";
import type { Category } from "@/lib/db/types";

import { routerMock, setSearchParams } from "../setup/navigation";

const categories: Category[] = [
  { slug: "worki-bokserskie", name: "Worki bokserskie", description: "", productCount: 8 },
  { slug: "rekawice", name: "Rękawice", description: "", productCount: 6 },
];

const renderFilters = () =>
  render(<ShopFilters categories={categories} totalLabel="Znaleziono 46 produktów" />);

/** The query string the component asked the router to navigate to. */
const pushedQuery = () => {
  const target = routerMock.push.mock.calls.at(-1)?.[0] as string;
  return new URLSearchParams(target.split("?")[1] ?? "");
};

describe("ShopFilters", () => {
  it("puts the search term in the URL", async () => {
    const user = userEvent.setup();
    renderFilters();

    await user.type(screen.getByLabelText("Szukaj"), "worek");
    await user.click(screen.getByRole("button", { name: "Filtruj" }));

    expect(pushedQuery().get("q")).toBe("worek");
  });

  it("converts the price filters from złoty to grosze", async () => {
    const user = userEvent.setup();
    renderFilters();

    await user.type(screen.getByLabelText("Cena od (zł)"), "200");
    await user.type(screen.getByLabelText("Cena do (zł)"), "400");
    await user.click(screen.getByRole("button", { name: "Filtruj" }));

    const query = pushedQuery();
    expect(query.get("minPrice")).toBe("20000");
    expect(query.get("maxPrice")).toBe("40000");
  });

  it("selects a category", async () => {
    const user = userEvent.setup();
    renderFilters();

    await user.click(screen.getByRole("button", { name: /Rękawice/ }));

    expect(pushedQuery().get("category")).toBe("rekawice");
  });

  it("drops the page when a filter changes", async () => {
    setSearchParams("page=4");
    const user = userEvent.setup();
    renderFilters();

    await user.click(screen.getByRole("button", { name: /Rękawice/ }));

    expect(pushedQuery().has("page")).toBe(false);
  });

  it("clears every filter at once", async () => {
    setSearchParams("q=worek&category=rekawice&minPrice=20000&inStock=true");
    const user = userEvent.setup();
    renderFilters();

    await user.click(screen.getByRole("button", { name: /Wyczyść/ }));

    expect(pushedQuery().toString()).toBe("");
  });

  it("hides the clear button when nothing is filtered", () => {
    renderFilters();
    expect(screen.queryByRole("button", { name: /Wyczyść/ })).not.toBeInTheDocument();
  });

  it("renders the current filters from the URL, not from local state", () => {
    setSearchParams("q=worek&minPrice=20000&inStock=true");
    renderFilters();

    expect(screen.getByLabelText("Szukaj")).toHaveValue("worek");
    expect(screen.getByLabelText("Cena od (zł)")).toHaveValue("200");
    expect(screen.getByLabelText("Tylko dostępne")).toBeChecked();
  });

  /**
   * Regression: the form used to be remounted with a `key` derived from the
   * query string, so every navigation tore the inputs down and the caret jumped
   * out of the search box mid-typing.
   */
  it("keeps focus in the search box when the URL changes underneath", async () => {
    const user = userEvent.setup();
    const { rerender } = renderFilters();

    const search = screen.getByLabelText("Szukaj");
    await user.click(search);
    expect(search).toHaveFocus();

    // The navigation the submit triggered has landed.
    setSearchParams("q=worek");
    rerender(
      <ShopFilters categories={categories} totalLabel="Znaleziono 8 produktów" />,
    );

    expect(screen.getByLabelText("Szukaj")).toHaveFocus();
    expect(screen.getByLabelText("Szukaj")).toBe(search);
  });

  it("syncs an unfocused input to the URL, e.g. after a back navigation", () => {
    const { rerender } = renderFilters();
    expect(screen.getByLabelText("Szukaj")).toHaveValue("");

    setSearchParams("q=rekawice");
    rerender(
      <ShopFilters categories={categories} totalLabel="Znaleziono 6 produktów" />,
    );

    expect(screen.getByLabelText("Szukaj")).toHaveValue("rekawice");
  });

  /** A navigation must never yank text out from under the cursor. */
  it("leaves a focused input alone while the visitor is typing", async () => {
    const user = userEvent.setup();
    const { rerender } = renderFilters();

    const search = screen.getByLabelText("Szukaj");
    await user.click(search);
    await user.type(search, "wpisuje");

    setSearchParams("q=cos-innego");
    rerender(
      <ShopFilters categories={categories} totalLabel="Znaleziono 1 produkt" />,
    );

    expect(search).toHaveValue("wpisuje");
  });
});
