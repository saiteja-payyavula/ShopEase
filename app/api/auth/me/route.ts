import type { NextRequest } from "next/server";
import { getSessionUser, requireUser } from "../../../lib/api/auth/session";
import { prisma } from "../../../lib/prisma";
import {
  assertSameOrigin,
  errorResponse,
  jsonResponse,
  publicUser,
  readJson,
} from "../../../lib/api/http";
import { profileUpdateSchema } from "../../../lib/api/schemas";

export async function GET(request: NextRequest) {
  try {
    return jsonResponse({ user: await getSessionUser(request) });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    assertSameOrigin(request);
    const user = await requireUser(request);
    const input = await readJson(request, profileUpdateSchema);
    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: {
        name: input.name,
        email: input.email,
        phone: input.phone ?? null,
      },
      select: {
        id: true,
        email: true,
        name: true,
        phone: true,
        role: true,
        createdAt: true,
      },
    });
    return jsonResponse({ user: publicUser(updatedUser) });
  } catch (error) {
    return errorResponse(error);
  }
}
