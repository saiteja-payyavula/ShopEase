import type { NextRequest } from "next/server";
import {
  getAdminCustomer,
} from "../../../../lib/api/admin";
import { requireAdmin } from "../../../../lib/api/auth/session";
import {
  ApiError,
  errorResponse,
  jsonResponse,
  parseQuery,
} from "../../../../lib/api/http";
import { listAdminCustomerOrders } from "../../../../lib/api/orders";
import {
  adminCustomerIdSchema,
  paginationQuerySchema,
} from "../../../../lib/api/schemas";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    await requireAdmin(request);
    const { id } = await context.params;
    const parsedId = adminCustomerIdSchema.safeParse(id);
    if (!parsedId.success) {
      throw new ApiError("Customer ID is invalid.", 400, "VALIDATION_ERROR");
    }

    const query = parseQuery(
      paginationQuerySchema,
      request.nextUrl.searchParams,
    );
    const customer = await getAdminCustomer(parsedId.data);
    const orders = await listAdminCustomerOrders(
      customer.id,
      query.page,
      query.pageSize,
    );
    return jsonResponse({ customer, ...orders });
  } catch (error) {
    return errorResponse(error);
  }
}
