import { afterEach, describe, expect, it, vi } from "vitest";

import { POST as login } from "@/app/api/auth/login/route";
import { POST as logout } from "@/app/api/auth/logout/route";
import { GET as me } from "@/app/api/auth/me/route";
import { POST as changePassword } from "@/app/api/auth/password/change/route";
import { POST as forgotPassword } from "@/app/api/auth/password/forgot/route";
import { POST as resetPassword } from "@/app/api/auth/password/reset/route";
import { POST as refresh } from "@/app/api/auth/refresh/route";
import { POST as register } from "@/app/api/auth/register/route";
import { DEMO_EMAIL, DEMO_PASSWORD } from "@/lib/db/seed/demo";
import type { PublicUser } from "@/lib/db/types";

import { clearCookies, readCookie } from "../setup/cookie-jar";
import { expectData, jsonRequest, readJson } from "../setup/request";

const NEW_USER = {
  email: "nowy@example.com",
  password: "Haslo123",
  firstName: "Ala",
  lastName: "Kowalska",
};

const call = <T>(handler: (r: never, c: never) => Promise<Response>, request: unknown) =>
  handler(request as never, {} as never) as Promise<Response> as Promise<
    Response & { __type?: T }
  >;

const post = (path: string, body?: unknown) => jsonRequest(path, { body, method: "POST" });

async function loginAs(email: string, password: string) {
  return call(login, post("/api/auth/login", { email, password }));
}

describe("POST /api/auth/register", () => {
  it("creates an account, signs in and hides the password hash", async () => {
    const response = await call(register, post("/api/auth/register", NEW_USER));
    const user = await expectData<PublicUser>(response);

    expect(response.status).toBe(201);
    expect(user.email).toBe(NEW_USER.email);
    expect(user).not.toHaveProperty("passwordHash");
    expect(readCookie("rs_access")?.options.httpOnly).toBe(true);
    expect(readCookie("rs_refresh")?.options.httpOnly).toBe(true);
  });

  it("rejects a duplicate address with a field-level error", async () => {
    await call(register, post("/api/auth/register", NEW_USER));
    clearCookies();

    const body = await readJson(
      await call(register, post("/api/auth/register", NEW_USER)),
    );

    expect(body.status).toBe(409);
    expect(body.error?.code).toBe("EMAIL_TAKEN");
    expect(body.error?.fields?.email).toBeDefined();
  });

  it("normalises the address to lowercase", async () => {
    await call(
      register,
      post("/api/auth/register", { ...NEW_USER, email: "MixedCase@Example.COM" }),
    );

    const user = await expectData<PublicUser>(await call(me, jsonRequest("/api/auth/me")));
    expect(user.email).toBe("mixedcase@example.com");
  });

  it("enforces the password policy", async () => {
    const body = await readJson(
      await call(register, post("/api/auth/register", { ...NEW_USER, password: "krotkie" })),
    );

    expect(body.error?.code).toBe("VALIDATION_ERROR");
    expect(body.error?.fields?.password).toBeDefined();
  });
});

describe("POST /api/auth/login", () => {
  it("signs in the demo account", async () => {
    const user = await expectData<PublicUser>(await loginAs(DEMO_EMAIL, DEMO_PASSWORD));
    expect(user.email).toBe(DEMO_EMAIL);
  });

  /** Same answer either way, so the endpoint cannot enumerate accounts. */
  it("gives the same error for a wrong password and an unknown address", async () => {
    const wrongPassword = await readJson(await loginAs(DEMO_EMAIL, "ZleHaslo123"));
    const unknownEmail = await readJson(await loginAs("nikt@example.com", "ZleHaslo123"));

    expect(wrongPassword.error?.code).toBe("INVALID_CREDENTIALS");
    expect(unknownEmail.error?.code).toBe("INVALID_CREDENTIALS");
    expect(wrongPassword.error?.message).toBe(unknownEmail.error?.message);
    expect(wrongPassword.status).toBe(unknownEmail.status);
  });
});

describe("GET /api/auth/me", () => {
  it("401s without a session", async () => {
    const body = await readJson(await call(me, jsonRequest("/api/auth/me")));

    expect(body.status).toBe(401);
    expect(body.error?.code).toBe("UNAUTHORIZED");
  });

  it("401s when the access cookie is garbage", async () => {
    await loginAs(DEMO_EMAIL, DEMO_PASSWORD);
    const { cookieJar } = await import("../setup/cookie-jar");
    cookieJar.set("rs_access", "nie.jest.tokenem");

    const body = await readJson(await call(me, jsonRequest("/api/auth/me")));
    expect(body.status).toBe(401);
  });
});

describe("POST /api/auth/logout", () => {
  it("clears the session and the cart cookies", async () => {
    await loginAs(DEMO_EMAIL, DEMO_PASSWORD);
    await call(logout, post("/api/auth/logout"));

    expect(readCookie("rs_access")).toBeUndefined();
    expect(readCookie("rs_refresh")).toBeUndefined();
    expect(readCookie("rs_cart")).toBeUndefined();
    expect(readCookie("rs_cart_count")).toBeUndefined();
  });
});

describe("POST /api/auth/refresh", () => {
  it("issues a fresh pair from the refresh cookie alone", async () => {
    await loginAs(DEMO_EMAIL, DEMO_PASSWORD);
    const { cookieJar } = await import("../setup/cookie-jar");
    cookieJar.delete("rs_access");

    const user = await expectData<PublicUser>(
      await call(refresh, post("/api/auth/refresh")),
    );

    expect(user.email).toBe(DEMO_EMAIL);
    expect(readCookie("rs_access")).toBeDefined();
  });

  it("401s with no refresh cookie", async () => {
    const body = await readJson(await call(refresh, post("/api/auth/refresh")));
    expect(body.status).toBe(401);
  });
});

describe("password change", () => {
  it("rejects a wrong current password against the right field", async () => {
    await loginAs(DEMO_EMAIL, DEMO_PASSWORD);

    const body = await readJson(
      await call(
        changePassword,
        post("/api/auth/password/change", {
          currentPassword: "ZleHaslo123",
          newPassword: "NoweHaslo123",
        }),
      ),
    );

    expect(body.error?.code).toBe("VALIDATION_ERROR");
    expect(body.error?.fields?.currentPassword).toBeDefined();
  });

  it("refuses a new password identical to the old one", async () => {
    await loginAs(DEMO_EMAIL, DEMO_PASSWORD);

    const body = await readJson(
      await call(
        changePassword,
        post("/api/auth/password/change", {
          currentPassword: DEMO_PASSWORD,
          newPassword: DEMO_PASSWORD,
        }),
      ),
    );

    expect(body.error?.fields?.newPassword).toBeDefined();
  });

  it("changes the password and keeps this device signed in", async () => {
    await loginAs(DEMO_EMAIL, DEMO_PASSWORD);
    await call(
      changePassword,
      post("/api/auth/password/change", {
        currentPassword: DEMO_PASSWORD,
        newPassword: "NoweHaslo123",
      }),
    );

    const stillIn = await readJson(await call(me, jsonRequest("/api/auth/me")));
    expect(stillIn.status).toBe(200);

    clearCookies();
    expect((await readJson(await loginAs(DEMO_EMAIL, "NoweHaslo123"))).status).toBe(200);
    clearCookies();
    expect((await readJson(await loginAs(DEMO_EMAIL, DEMO_PASSWORD))).status).toBe(401);
  });

  /**
   * A password change has to log other devices out — that is the whole point of
   * `sessionsValidFrom`.
   */
  it("invalidates a token issued before the change", async () => {
    // JWT `iat` is in whole seconds, so login and the change have to land in
    // different seconds for the comparison to mean anything. Only `Date` is
    // faked — faking timers outright would hang bcrypt.
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-08-03T10:00:00.000Z"));

    await loginAs(DEMO_EMAIL, DEMO_PASSWORD);
    const staleAccess = readCookie("rs_access")!.value;

    vi.setSystemTime(new Date("2026-08-03T10:00:05.000Z"));

    await call(
      changePassword,
      post("/api/auth/password/change", {
        currentPassword: DEMO_PASSWORD,
        newPassword: "NoweHaslo123",
      }),
    );

    // Another device still presenting the old cookie.
    const { cookieJar } = await import("../setup/cookie-jar");
    cookieJar.set("rs_access", staleAccess);

    const body = await readJson(await call(me, jsonRequest("/api/auth/me")));
    expect(body.status).toBe(401);
  });

  afterEach(() => {
    vi.useRealTimers();
  });
});

describe("password reset", () => {
  async function requestReset(email: string) {
    const data = await expectData<{ devToken?: string }>(
      await call(forgotPassword, post("/api/auth/password/forgot", { email })),
    );
    return data.devToken;
  }

  /** Answering differently would turn this into an account-existence oracle. */
  it("answers 200 whether or not the account exists", async () => {
    const known = await readJson(
      await call(forgotPassword, post("/api/auth/password/forgot", { email: DEMO_EMAIL })),
    );
    const unknown = await readJson(
      await call(
        forgotPassword,
        post("/api/auth/password/forgot", { email: "nikt@example.com" }),
      ),
    );

    expect(known.status).toBe(200);
    expect(unknown.status).toBe(200);
    expect(
      (known.data as { message: string }).message,
    ).toBe((unknown.data as { message: string }).message);
  });

  it("does not mint a token for an unknown address", async () => {
    expect(await requestReset("nikt@example.com")).toBeUndefined();
  });

  it("sets a new password with the token", async () => {
    const token = await requestReset(DEMO_EMAIL);

    const body = await readJson(
      await call(
        resetPassword,
        post("/api/auth/password/reset", { token, password: "PoResecie123" }),
      ),
    );

    expect(body.status).toBe(200);
    clearCookies();
    expect((await readJson(await loginAs(DEMO_EMAIL, "PoResecie123"))).status).toBe(200);
  });

  it("burns the token after one use", async () => {
    const token = await requestReset(DEMO_EMAIL);
    await call(
      resetPassword,
      post("/api/auth/password/reset", { token, password: "PoResecie123" }),
    );

    const replay = await readJson(
      await call(
        resetPassword,
        post("/api/auth/password/reset", { token, password: "JeszczeInne123" }),
      ),
    );

    expect(replay.error?.code).toBe("TOKEN_INVALID");
  });

  it("invalidates every other outstanding token for that account", async () => {
    const first = await requestReset(DEMO_EMAIL);
    const second = await requestReset(DEMO_EMAIL);

    await call(
      resetPassword,
      post("/api/auth/password/reset", { token: second, password: "PoResecie123" }),
    );

    const stale = await readJson(
      await call(
        resetPassword,
        post("/api/auth/password/reset", { token: first, password: "JeszczeInne123" }),
      ),
    );

    expect(stale.error?.code).toBe("TOKEN_INVALID");
  });

  it("rejects an unknown token", async () => {
    const body = await readJson(
      await call(
        resetPassword,
        post("/api/auth/password/reset", { token: "wymyslony", password: "Haslo1234" }),
      ),
    );

    expect(body.error?.code).toBe("TOKEN_INVALID");
  });
});
