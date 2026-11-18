import type { NextRequest } from "next/server";
import {
  addWishlistItem,
  getWishlist,
} from "../../lib/api/wishlist";
import { requireUser } from "../../lib/api/auth/session";
import {
  assertSameOrigin,
  errorResponse,
  jsonResponse,
  readJson,
} from "../../lib/api/http";
import { wishlistItemSchema } from "../../lib/api/schemas";

export async function GET(request: NextRequest) {
  try {
    const user = await requireUser(request);
    return jsonResponse(await getWishlist(user.id));
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    assertSameOrigin(request);
    const user = await requireUser(request);
    const { productSlug } = await readJson(request, wishlistItemSchema);
    return jsonResponse(await addWishlistItem(user.id, productSlug), 201);
  } catch (error) {
    return errorResponse(error);
  }
}
