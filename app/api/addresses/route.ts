import type { NextRequest } from "next/server";
import {
  createUserAddress,
  listUserAddresses,
} from "../../lib/api/addresses";
import { requireUser } from "../../lib/api/auth/session";
import {
  assertSameOrigin,
  errorResponse,
  jsonResponse,
  readJson,
} from "../../lib/api/http";
import { addressCreateSchema } from "../../lib/api/schemas";

export async function GET(request: NextRequest) {
  try {
    const user = await requireUser(request);
    return jsonResponse({ addresses: await listUserAddresses(user.id) });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    assertSameOrigin(request);
    const user = await requireUser(request);
    const input = await readJson(request, addressCreateSchema);
    return jsonResponse(
      { address: await createUserAddress(user.id, input) },
      201,
    );
  } catch (error) {
    return errorResponse(error);
  }
}
