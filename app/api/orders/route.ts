import type { NextRequest } from "next/server";
import {
  createGuestOrder,
  createOrder,
  listUserOrders,
} from "../../lib/api/orders";
import {
  getSessionUser,
  requireUser,
  setGuestOrderCookie,
} from "../../lib/api/auth/session";
import {
  assertSameOrigin,
  errorResponse,
  jsonResponse,
  parseQuery,
  readJson,
} from "../../lib/api/http";
import {
  guestOrderCreateSchema,
  orderCreateSchema,
  paginationQuerySchema,
} from "../../lib/api/schemas";

export async function GET(request: NextRequest) {
  try {
    const user = await requireUser(request);
    const { page, pageSize } = parseQuery(
      paginationQuerySchema,
      request.nextUrl.searchParams,
    );
    return jsonResponse(await listUserOrders(user.id, page, pageSize));
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    assertSameOrigin(request);
    const user = await getSessionUser(request);

    if (user) {
      const input = await readJson(request, orderCreateSchema);
      const order = await createOrder(
        { id: user.id, name: user.name, email: user.email },
        input,
      );
      return jsonResponse(order, 201);
    }

    const input = await readJson(request, guestOrderCreateSchema);
    const { order, guestAccessToken } = await createGuestOrder(input);
    const response = jsonResponse(order, 201);
    setGuestOrderCookie(response, order.reference, guestAccessToken);
    return response;
  } catch (error) {
    return errorResponse(error);
  }
}
