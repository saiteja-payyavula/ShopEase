import type { NextRequest } from "next/server";
import {
  deleteAdminProduct,
  getAdminProduct,
  updateAdminProduct,
} from "../../../../lib/api/admin";
import { requireAdmin } from "../../../../lib/api/auth/session";
import {
  assertSameOrigin,
  errorResponse,
  jsonResponse,
  readJson,
} from "../../../../lib/api/http";
import { adminProductUpdateSchema } from "../../../../lib/api/schemas";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(request: NextRequest, context: RouteContext) {
  try {
    await requireAdmin(request);
    const { id } = await context.params;
    return jsonResponse(await getAdminProduct(id));
  } catch (error) {
    return errorResponse(error);
  }
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  try {
    assertSameOrigin(request);
    await requireAdmin(request);
    const { id } = await context.params;
    const input = await readJson(request, adminProductUpdateSchema);
    return jsonResponse(await updateAdminProduct(id, input));
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  try {
    assertSameOrigin(request);
    await requireAdmin(request);
    const { id } = await context.params;
    return jsonResponse(await deleteAdminProduct(id));
  } catch (error) {
    return errorResponse(error);
  }
}
