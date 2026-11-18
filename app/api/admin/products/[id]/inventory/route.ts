import type { NextRequest } from "next/server";
import { updateInventory } from "../../../../../lib/api/admin";
import { requireAdmin } from "../../../../../lib/api/auth/session";
import {
  assertSameOrigin,
  errorResponse,
  jsonResponse,
  readJson,
} from "../../../../../lib/api/http";
import { inventoryUpdateSchema } from "../../../../../lib/api/schemas";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    assertSameOrigin(request);
    await requireAdmin(request);
    const { id } = await context.params;
    const { stock } = await readJson(request, inventoryUpdateSchema);
    return jsonResponse(await updateInventory(id, stock));
  } catch (error) {
    return errorResponse(error);
  }
}
