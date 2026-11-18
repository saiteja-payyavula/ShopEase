import type { NextRequest } from "next/server";
import { getCart, addCartItem } from "../../lib/api/cart";
import { requireUser } from "../../lib/api/auth/session";
import {
  assertSameOrigin,
  errorResponse,
  jsonResponse,
  readJson,
} from "../../lib/api/http";
import { cartItemSchema } from "../../lib/api/schemas";

export async function GET(request: NextRequest) {
  try {
    const user = await requireUser(request);
    return jsonResponse(await getCart(user.id));
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    assertSameOrigin(request);
    const user = await requireUser(request);
    const input = await readJson(request, cartItemSchema);
    return jsonResponse(await addCartItem(user.id, input), 201);
  } catch (error) {
    return errorResponse(error);
  }
}
