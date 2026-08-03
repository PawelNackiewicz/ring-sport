import type { NextRequest } from "next/server";

import { apiErrors } from "@/lib/api/errors";
import { parseParam, route } from "@/lib/api/handler";
import { ok } from "@/lib/api/response";
import { getSession } from "@/lib/auth/session";
import { ordersRepo } from "@/lib/db/repositories/orders";

// GET /api/orders/[id] — one order. 403 when it belongs to somebody else.
export const GET = route(
  async (_request: NextRequest, context: RouteContext<"/api/orders/[id]">) => {
    const { id } = await context.params;

    const order = await ordersRepo.findById(parseParam(id, "id"));
    if (!order) throw apiErrors.notFound("Nie znaleziono zamówienia.");

    const session = await getSession();

    if (order.userId) {
      if (!session) throw apiErrors.unauthorized();
      if (session.user.id !== order.userId) throw apiErrors.forbidden();
    }
    // Guest orders stay reachable by id — that link is the only receipt the
    // customer gets, since there is no account to look it up in.

    return ok(order);
  },
);
