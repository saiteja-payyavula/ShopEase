import type { NextRequest } from "next/server";
import { listProducts } from "../../lib/api/catalog";
import { errorResponse, jsonResponse, parseQuery } from "../../lib/api/http";
import { productQuerySchema } from "../../lib/api/schemas";

export async function GET(request: NextRequest) {
  try {
    const query = parseQuery(productQuerySchema, request.nextUrl.searchParams);
    return jsonResponse(await listProducts(query));
  } catch (error) {
    return errorResponse(error);
  }
}
