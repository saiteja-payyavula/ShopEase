import type { NextRequest } from "next/server";
import { getUserOrder } from "../../../lib/api/orders";
import { requireUser } from "../../../lib/api/auth/session";
import { errorResponse, jsonResponse } from "../../../lib/api/http";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ reference: string }> },
) {
  try {
    const user = await requireUser(request);
    const { reference } = await context.params;
    return jsonResponse(await getUserOrder(user.id, reference));
  } catch (error) {
    return errorResponse(error);
  }
}
