import { describe, expect, it } from "vitest";

import { POST as forgotPassword } from "@/app/api/auth/password/forgot/route";
import { POST as register } from "@/app/api/auth/register/route";
import { POST as createQuote } from "@/app/api/quotes/route";
import { RATE_LIMITS } from "@/lib/api/rate-limit";

import { jsonRequest, readJson } from "../setup/request";

const noContext = {} as never;

/** Requests from one test share an IP so they land in the same bucket. */
let ipCounter = 0;
const freshIp = () => `192.168.10.${(ipCounter += 1) % 250}`;

const quoteBody = {
  name: "Jan Nowak",
  email: "jan@example.com",
  phone: "601202303",
  type: "ring",
  message: "Proszę o wycenę ringu 6 x 6 m na podeście.",
};

describe("rate limiting", () => {
  it("allows requests up to the limit and blocks the next one", async () => {
    const ip = freshIp();
    const { limit } = RATE_LIMITS.quotes;

    for (let attempt = 1; attempt <= limit; attempt += 1) {
      const body = await readJson(
        await createQuote(jsonRequest("/api/quotes", { body: quoteBody, ip }), noContext),
      );
      expect(body.status, `żądanie ${attempt}`).toBe(201);
    }

    const blocked = await readJson(
      await createQuote(jsonRequest("/api/quotes", { body: quoteBody, ip }), noContext),
    );

    expect(blocked.status).toBe(429);
    expect(blocked.error?.code).toBe("RATE_LIMITED");
  });

  it("counts per IP, so one client cannot lock out another", async () => {
    const noisy = freshIp();
    const quiet = freshIp();

    for (let attempt = 0; attempt <= RATE_LIMITS.quotes.limit; attempt += 1) {
      await createQuote(jsonRequest("/api/quotes", { body: quoteBody, ip: noisy }), noContext);
    }

    const other = await readJson(
      await createQuote(jsonRequest("/api/quotes", { body: quoteBody, ip: quiet }), noContext),
    );

    expect(other.status).toBe(201);
  });

  it("keeps separate buckets per endpoint", async () => {
    const ip = freshIp();

    for (let attempt = 0; attempt <= RATE_LIMITS.quotes.limit; attempt += 1) {
      await createQuote(jsonRequest("/api/quotes", { body: quoteBody, ip }), noContext);
    }

    // Quotes are exhausted for this IP; registration must be unaffected.
    const registration = await readJson(
      await register(
        jsonRequest("/api/auth/register", {
          ip,
          body: {
            email: "nowy@example.com",
            password: "Haslo123",
            firstName: "Ala",
            lastName: "Kowalska",
          },
        }),
        noContext,
      ),
    );

    expect(registration.status).toBe(201);
  });

  it("throttles password-reset requests", async () => {
    const ip = freshIp();

    for (let attempt = 0; attempt < RATE_LIMITS.forgotPassword.limit; attempt += 1) {
      const body = await readJson(
        await forgotPassword(
          jsonRequest("/api/auth/password/forgot", {
            ip,
            body: { email: "test@ring-sport.pl" },
          }),
          noContext,
        ),
      );
      expect(body.status).toBe(200);
    }

    const blocked = await readJson(
      await forgotPassword(
        jsonRequest("/api/auth/password/forgot", {
          ip,
          body: { email: "test@ring-sport.pl" },
        }),
        noContext,
      ),
    );

    expect(blocked.error?.code).toBe("RATE_LIMITED");
  });

  it("tells the visitor roughly how long to wait", async () => {
    const ip = freshIp();

    for (let attempt = 0; attempt <= RATE_LIMITS.quotes.limit; attempt += 1) {
      await createQuote(jsonRequest("/api/quotes", { body: quoteBody, ip }), noContext);
    }

    const blocked = await readJson(
      await createQuote(jsonRequest("/api/quotes", { body: quoteBody, ip }), noContext),
    );

    expect(blocked.error?.message).toMatch(/\d+ min/);
  });
});

describe("POST /api/quotes", () => {
  it("accepts an enquiry without a product", async () => {
    const body = await readJson(
      await createQuote(
        jsonRequest("/api/quotes", { body: quoteBody, ip: freshIp() }),
        noContext,
      ),
    );

    expect(body.status).toBe(201);
    expect((body.data as { id: string }).id).toMatch(/^qte_/);
  });

  it("rejects a message that says nothing", async () => {
    const body = await readJson(
      await createQuote(
        jsonRequest("/api/quotes", {
          ip: freshIp(),
          body: { ...quoteBody, message: "krótko" },
        }),
        noContext,
      ),
    );

    expect(body.error?.fields?.message).toBeDefined();
  });

  it("rejects an unknown enquiry type", async () => {
    const body = await readJson(
      await createQuote(
        jsonRequest("/api/quotes", {
          ip: freshIp(),
          body: { ...quoteBody, type: "cokolwiek" },
        }),
        noContext,
      ),
    );

    expect(body.error?.fields?.type).toBeDefined();
  });

  /** An unresolvable product reference must not lose the enquiry. */
  it("keeps the enquiry when the product reference is bogus", async () => {
    const body = await readJson(
      await createQuote(
        jsonRequest("/api/quotes", {
          ip: freshIp(),
          body: { ...quoteBody, productId: "prd_nie_ma" },
        }),
        noContext,
      ),
    );

    expect(body.status).toBe(201);
  });
});
