import { vi } from "vitest";

/* -------------------------------------------------------------------------- */
/*  App Router test doubles                                                   */
/*                                                                            */
/*  jsdom has no router. These stand in for the navigation hooks and let a     */
/*  test drive the URL, which is where the shop keeps its filter state.        */
/* -------------------------------------------------------------------------- */

export const routerMock = {
  push: vi.fn(),
  replace: vi.fn(),
  refresh: vi.fn(),
  back: vi.fn(),
  forward: vi.fn(),
  prefetch: vi.fn(),
};

let searchParams = new URLSearchParams();
let pathname = "/pl/sklep";

/** Point the mocked `useSearchParams()` at a new query string. */
export function setSearchParams(query: string): void {
  searchParams = new URLSearchParams(query);
}

export function setPathname(value: string): void {
  pathname = value;
}

export function getSearchParams(): URLSearchParams {
  return searchParams;
}

export function getPathname(): string {
  return pathname;
}

export function resetNavigation(): void {
  searchParams = new URLSearchParams();
  pathname = "/pl/sklep";
  routerMock.push.mockReset();
  routerMock.replace.mockReset();
  routerMock.refresh.mockReset();
}
