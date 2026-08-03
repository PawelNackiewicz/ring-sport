/* -------------------------------------------------------------------------- */
/*  In-memory cookie jar                                                      */
/*                                                                            */
/*  Stands in for `next/headers`' cookie store so route handlers can be called */
/*  directly as functions — no server, no HTTP. It implements only the surface */
/*  the app actually uses (get/set/delete/has), and records the options passed  */
/*  in so tests can assert on `httpOnly`, `maxAge` and friends.                */
/* -------------------------------------------------------------------------- */

export type CookieOptions = {
  httpOnly?: boolean;
  sameSite?: boolean | "lax" | "strict" | "none";
  secure?: boolean;
  path?: string;
  maxAge?: number;
};

export type StoredCookie = {
  name: string;
  value: string;
  options: CookieOptions;
};

const jar = new Map<string, StoredCookie>();

export const cookieJar = {
  get(name: string): { name: string; value: string } | undefined {
    const found = jar.get(name);
    return found ? { name: found.name, value: found.value } : undefined;
  },

  set(
    nameOrCookie: string | (CookieOptions & { name: string; value: string }),
    value?: string,
    options: CookieOptions = {},
  ): void {
    if (typeof nameOrCookie === "object") {
      const { name, value: objectValue, ...rest } = nameOrCookie;
      jar.set(name, { name, value: objectValue, options: rest });
      return;
    }
    jar.set(nameOrCookie, {
      name: nameOrCookie,
      value: value ?? "",
      options,
    });
  },

  delete(name: string): void {
    jar.delete(name);
  },

  has(name: string): boolean {
    return jar.has(name);
  },

  getAll(): StoredCookie[] {
    return [...jar.values()];
  },
};

/* -------------------------------------------------------------------------- */
/*  Test helpers                                                              */
/* -------------------------------------------------------------------------- */

/** Full record including the options the app set — for assertions. */
export function readCookie(name: string): StoredCookie | undefined {
  return jar.get(name);
}

export function clearCookies(): void {
  jar.clear();
}
