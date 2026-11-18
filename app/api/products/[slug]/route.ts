import type { NextRequest } from "next/server";
import { getProductBySlug } from "../../../lib/api/catalog";
import { errorResponse, jsonResponse } from "../../../lib/api/http";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ slug: string }> },
) {
  try {
    const { slug } = await context.params;
    return jsonResponse(await getProductBySlug(slug));
  } catch (error) {
    return errorResponse(error);
  }
}
