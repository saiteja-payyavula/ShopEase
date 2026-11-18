import type { NextRequest } from "next/server";
import {
  removeCartItem,
  updateCartItem,
} from "../../../../lib/api/cart";
import { requireUser } from "../../../../lib/api/auth/session";
import {
  assertSameOrigin,
  errorResponse,
  jsonResponse,
  readJson,
} from "../../../../lib/api/http";
import { cartItemUpdateSchema } from "../../../../lib/api/schemas";

type RouteContext = { params: Promise<{ itemId: string }> };

export async function PATCH(request: NextRequest, context: RouteContext) {
  try {
    assertSameOrigin(request);
    const user = await requireUser(request);
    const { itemId } = await context.params;
    const update = await readJson(request, cartItemUpdateSchema);
    return jsonResponse(await updateCartItem(user.id, itemId, update));
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  try {
    assertSameOrigin(request);
    const user = await requireUser(request);
    const { itemId } = await context.params;
    return jsonResponse(await removeCartItem(user.id, itemId));
  } catch (error) {
    return errorResponse(error);
  }
}
