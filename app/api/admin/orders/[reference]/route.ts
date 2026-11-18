import type { NextRequest } from "next/server";
import {
  getAdminOrder,
  updateOrderStatus,
} from "../../../../lib/api/orders";
import { requireAdmin } from "../../../../lib/api/auth/session";
import {
  assertSameOrigin,
  errorResponse,
  jsonResponse,
  readJson,
} from "../../../../lib/api/http";
import { orderStatusUpdateSchema } from "../../../../lib/api/schemas";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ reference: string }> },
) {
  try {
    await requireAdmin(request);
    const { reference } = await context.params;
    return jsonResponse(await getAdminOrder(reference));
  } catch (error) {
    return errorResponse(error);
  }
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ reference: string }> },
) {
  try {
    assertSameOrigin(request);
    await requireAdmin(request);
    const { reference } = await context.params;
    const { status } = await readJson(request, orderStatusUpdateSchema);
    return jsonResponse(await updateOrderStatus(reference, status));
  } catch (error) {
    return errorResponse(error);
  }
}
