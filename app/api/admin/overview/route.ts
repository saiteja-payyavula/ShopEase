import type { NextRequest } from "next/server";
import { getAdminOverview } from "../../../lib/api/admin";
import { requireAdmin } from "../../../lib/api/auth/session";
import { errorResponse, jsonResponse } from "../../../lib/api/http";

export async function GET(request: NextRequest) {
  try {
    await requireAdmin(request);
    return jsonResponse(await getAdminOverview());
  } catch (error) {
    return errorResponse(error);
  }
}
