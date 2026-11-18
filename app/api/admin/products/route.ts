import type { NextRequest } from "next/server";
import {
  createAdminProduct,
  listAdminProducts,
} from "../../../lib/api/admin";
import { requireAdmin } from "../../../lib/api/auth/session";
import {
  assertSameOrigin,
  errorResponse,
  jsonResponse,
  parseQuery,
  readJson,
} from "../../../lib/api/http";
import {
  adminProductCreateSchema,
  adminProductQuerySchema,
} from "../../../lib/api/schemas";

export async function GET(request: NextRequest) {
  try {
    await requireAdmin(request);
    const query = parseQuery(
      adminProductQuerySchema,
      request.nextUrl.searchParams,
    );
    return jsonResponse(await listAdminProducts(query));
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    assertSameOrigin(request);
    await requireAdmin(request);
    const input = await readJson(request, adminProductCreateSchema);
    return jsonResponse(await createAdminProduct(input), 201);
  } catch (error) {
    return errorResponse(error);
  }
}
