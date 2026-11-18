import type { NextRequest } from "next/server";
import { removeWishlistItem } from "../../../../lib/api/wishlist";
import { requireUser } from "../../../../lib/api/auth/session";
import {
  assertSameOrigin,
  errorResponse,
  jsonResponse,
} from "../../../../lib/api/http";

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ productSlug: string }> },
) {
  try {
    assertSameOrigin(request);
    const user = await requireUser(request);
    const { productSlug } = await context.params;
    return jsonResponse(await removeWishlistItem(user.id, productSlug));
  } catch (error) {
    return errorResponse(error);
  }
}
