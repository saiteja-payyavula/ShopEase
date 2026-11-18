import type { NextRequest } from "next/server";
import { listAdminCustomers } from "../../../lib/api/admin";
import { requireAdmin } from "../../../lib/api/auth/session";
import {
  errorResponse,
  jsonResponse,
  parseQuery,
} from "../../../lib/api/http";
import { adminCustomerQuerySchema } from "../../../lib/api/schemas";

export async function GET(request: NextRequest) {
  try {
    await requireAdmin(request);
    const query = parseQuery(
      adminCustomerQuerySchema,
      request.nextUrl.searchParams,
    );
    return jsonResponse(await listAdminCustomers(query));
  } catch (error) {
    return errorResponse(error);
  }
}
