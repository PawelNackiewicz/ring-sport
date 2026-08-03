import { SignJWT } from "jose";
import { describe, expect, it } from "vitest";

import { signToken, verifyToken } from "@/lib/auth/jwt";

describe("signToken / verifyToken", () => {
  it("round-trips an access token", async () => {
    const token = await signToken("usr_1", "access");
    const claims = await verifyToken(token, "access");

    expect(claims?.userId).toBe("usr_1");
    expect(claims?.type).toBe("access");
    expect(typeof claims?.issuedAt).toBe("number");
  });

  /**
   * The `typ` claim is what stops a long-lived refresh token from being used as
   * an access token — the most valuable property of this whole module.
   */
  it("refuses a refresh token presented as an access token", async () => {
    const refresh = await signToken("usr_1", "refresh");
    expect(await verifyToken(refresh, "access")).toBeNull();
  });

  it("refuses an access token presented as a refresh token", async () => {
    const access = await signToken("usr_1", "access");
    expect(await verifyToken(access, "refresh")).toBeNull();
  });

  it("rejects a tampered payload", async () => {
    const token = await signToken("usr_1", "access");
    const [header, , signature] = token.split(".");
    const forged = Buffer.from(
      JSON.stringify({ sub: "usr_admin", typ: "access", iat: 1, exp: 9_999_999_999 }),
    ).toString("base64url");

    expect(await verifyToken(`${header}.${forged}.${signature}`, "access")).toBeNull();
  });

  it("rejects a token signed with a different secret", async () => {
    const foreign = await new SignJWT({ typ: "access" })
      .setProtectedHeader({ alg: "HS256" })
      .setSubject("usr_1")
      .setIssuer("ring-sport")
      .setIssuedAt()
      .setExpirationTime("15m")
      .sign(new TextEncoder().encode("nie-nasz-sekret"));

    expect(await verifyToken(foreign, "access")).toBeNull();
  });

  it("rejects an expired token", async () => {
    const expired = await new SignJWT({ typ: "access" })
      .setProtectedHeader({ alg: "HS256" })
      .setSubject("usr_1")
      .setIssuer("ring-sport")
      .setIssuedAt(Math.floor(Date.now() / 1000) - 3600)
      .setExpirationTime(Math.floor(Date.now() / 1000) - 60)
      .sign(new TextEncoder().encode("ring-sport-dev-secret-do-not-use-in-production"));

    expect(await verifyToken(expired, "access")).toBeNull();
  });

  it("rejects garbage instead of throwing", async () => {
    expect(await verifyToken("", "access")).toBeNull();
    expect(await verifyToken("nie.jest.tokenem", "access")).toBeNull();
  });
});
