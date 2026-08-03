/**
 * `Intl` separates the amount from "zł" with a narrow/non-breaking space, and
 * which one it picks depends on the ICU build. Comparing against a literal with
 * an invisible character in it is a trap, so tests normalise every kind of
 * space to a plain one first.
 */
export function normalizePrice(value: string): string {
  return value.replace(/[\s  ]+/g, " ").trim();
}
