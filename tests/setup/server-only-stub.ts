/**
 * `server-only` throws on import outside a React Server Component, which would
 * break every test that touches the data or auth layer. Vitest aliases the
 * package to this no-op — the marker has no runtime behaviour to preserve.
 */
export {};
