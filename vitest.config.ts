import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

/** `server-only` throws when imported outside an RSC — swap it for a no-op. */
const serverOnlyAlias = {
  "server-only": new URL("./tests/setup/server-only-stub.ts", import.meta.url)
    .pathname,
};

/** `@/*` comes from tsconfig; Vite resolves it natively, no plugin needed. */
const resolve = { alias: serverOnlyAlias, tsconfigPaths: true } as const;

/**
 * Two projects, because the suites need different environments:
 *
 * - `unit` — pure logic plus the route handlers, in Node. Handlers run here too:
 *   they are plain functions, and `next/headers` is swapped for an in-memory
 *   cookie jar in `tests/setup/server.ts`, so no server has to be booted.
 * - `components` — React components in jsdom.
 */
export default defineConfig({
  resolve,
  test: {
    projects: [
      {
        resolve,
        test: {
          name: "unit",
          environment: "node",
          include: ["tests/unit/**/*.test.ts", "tests/integration/**/*.test.ts"],
          setupFiles: ["tests/setup/server.ts"],
        },
      },
      {
        plugins: [react()],
        resolve,
        test: {
          name: "components",
          environment: "jsdom",
          include: ["tests/components/**/*.test.tsx"],
          setupFiles: ["tests/setup/dom.tsx"],
        },
      },
    ],
  },
});
