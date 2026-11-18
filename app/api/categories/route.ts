import { listCategories } from "../../lib/api/catalog";
import { errorResponse, jsonResponse } from "../../lib/api/http";

export async function GET() {
  try {
    return jsonResponse(await listCategories());
  } catch (error) {
    return errorResponse(error);
  }
}
