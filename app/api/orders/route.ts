import type { NextRequest } from "next/server";
import { createOrder, listUserOrders } from "../../lib/api/orders";
import { requireUser } from "../../lib/api/auth/session";
import {
  assertSameOrigin,
  errorResponse,
  jsonResponse,
  parseQuery,
  readJson,
} from "../../lib/api/http";
import {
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
    const user = await requireUser(request);
    const input = await readJson(request, orderCreateSchema);
    return jsonResponse(
      await createOrder(
        { id: user.id, name: user.name, email: user.email },
        input,
      ),
      201,
    );
  } catch (error) {
    return errorResponse(error);
  }
}
