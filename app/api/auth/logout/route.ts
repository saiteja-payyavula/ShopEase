import type { NextRequest } from "next/server";
import {
  assertSameOrigin,
  errorResponse,
  jsonResponse,
} from "../../../lib/api/http";
import {
  clearSessionCookie,
  revokeSession,
} from "../../../lib/api/auth/session";

export async function POST(request: NextRequest) {
  try {
    assertSameOrigin(request);
    await revokeSession(request);
    const response = jsonResponse({ success: true });
    clearSessionCookie(response);
    return response;
  } catch (error) {
    return errorResponse(error);
  }
}
