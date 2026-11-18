import type { NextRequest } from "next/server";
import { prisma } from "../../../lib/prisma";
import {
  assertSameOrigin,
  errorResponse,
  jsonResponse,
  publicUser,
  readJson,
  ApiError,
} from "../../../lib/api/http";
import { verifyPassword } from "../../../lib/api/auth/password";
import { createSession, setSessionCookie } from "../../../lib/api/auth/session";
import { loginSchema } from "../../../lib/api/schemas";

export async function POST(request: NextRequest) {
  try {
    assertSameOrigin(request);
    const input = await readJson(request, loginSchema);
    const user = await prisma.user.findUnique({
      where: { email: input.email },
      select: {
        id: true,
        email: true,
        name: true,
        phone: true,
        role: true,
        createdAt: true,
        passwordHash: true,
      },
    });
    if (
      !user?.passwordHash ||
      !(await verifyPassword(input.password, user.passwordHash))
    ) {
      throw new ApiError(
        "Email or password is incorrect.",
        401,
        "INVALID_CREDENTIALS",
      );
    }

    const session = await createSession(user.id);
    const response = jsonResponse({
      user: publicUser({
        id: user.id,
        email: user.email,
        name: user.name,
        phone: user.phone,
        role: user.role,
        createdAt: user.createdAt,
      }),
    });
    setSessionCookie(response, session.token, session.expiresAt);
    return response;
  } catch (error) {
    return errorResponse(error);
  }
}
