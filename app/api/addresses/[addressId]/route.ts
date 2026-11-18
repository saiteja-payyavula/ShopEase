import type { NextRequest } from "next/server";
import { deleteUserAddress } from "../../../lib/api/addresses";
import { requireUser } from "../../../lib/api/auth/session";
import {
  assertSameOrigin,
  errorResponse,
  jsonResponse,
} from "../../../lib/api/http";

type RouteContext = { params: Promise<{ addressId: string }> };

export async function DELETE(
  request: NextRequest,
  context: RouteContext,
) {
  try {
    assertSameOrigin(request);
    const user = await requireUser(request);
    const { addressId } = await context.params;
    return jsonResponse(await deleteUserAddress(user.id, addressId));
  } catch (error) {
    return errorResponse(error);
  }
}
