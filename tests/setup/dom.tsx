import "@testing-library/jest-dom/vitest";

import { cleanup } from "@testing-library/react";
import { afterEach, beforeEach, vi } from "vitest";

import {
  getPathname,
  getSearchParams,
  resetNavigation,
  routerMock,
} from "./navigation";

// Radix measures elements and jsdom has no layout engine; without these the
// Sheet/Dialog primitives throw as soon as they open.
if (!Element.prototype.hasPointerCapture) {
  Element.prototype.hasPointerCapture = () => false;
  Element.prototype.setPointerCapture = () => {};
  Element.prototype.releasePointerCapture = () => {};
}
if (!Element.prototype.scrollIntoView) {
  Element.prototype.scrollIntoView = () => {};
}
if (!window.matchMedia) {
  window.matchMedia = (query: string) =>
    ({
      matches: false,
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    }) as MediaQueryList;
}

vi.mock("next/navigation", () => ({
  useRouter: () => routerMock,
  usePathname: () => getPathname(),
  useSearchParams: () => getSearchParams(),
  redirect: vi.fn(),
  notFound: vi.fn(),
}));

// `next/image` needs the Next runtime; a plain <img> is enough to assert on.
vi.mock("next/image", () => ({
  default: ({
    src,
    alt,
    ...rest
  }: {
    src: string;
    alt: string;
    [key: string]: unknown;
  }) => {
    // `fill` and `sizes` are next/image concepts that a plain <img> rejects.
    const { fill: _fill, sizes: _sizes, loading, ...safe } = rest;
    void _fill;
    void _sizes;
    // eslint-disable-next-line @next/next/no-img-element
    return (
      <img
        src={src}
        alt={alt}
        loading={loading as "lazy" | "eager" | undefined}
        {...safe}
      />
    );
  },
}));

beforeEach(() => {
  resetNavigation();
  document.cookie = "rs_cart_count=; max-age=0; path=/";
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});
