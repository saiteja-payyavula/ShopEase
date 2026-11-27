import type { NextRequest } from "next/server";
import { getOrderForViewer } from "../../../lib/api/orders";
import {
  getGuestOrderToken,
  getSessionUser,
} from "../../../lib/api/auth/session";
import { errorResponse, jsonResponse } from "../../../lib/api/http";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ reference: string }> },
) {
  try {
    const { reference } = await context.params;
    const user = await getSessionUser(request);
    const guestToken = getGuestOrderToken(request, reference);

    return jsonResponse(
      await getOrderForViewer(reference, {
        userId: user?.id,
        guestToken,
      }),
    );
  } catch (error) {
    return errorResponse(error);
  }
}
