import type { NextRequest } from "next/server";
import { listAdminOrders } from "../../../lib/api/orders";
import { requireAdmin } from "../../../lib/api/auth/session";
import {
  errorResponse,
  jsonResponse,
  parseQuery,
} from "../../../lib/api/http";
import { adminOrderQuerySchema } from "../../../lib/api/schemas";

export async function GET(request: NextRequest) {
  try {
    await requireAdmin(request);
    const query = parseQuery(
      adminOrderQuerySchema,
      request.nextUrl.searchParams,
    );
    return jsonResponse(await listAdminOrders(query));
  } catch (error) {
    return errorResponse(error);
  }
}
