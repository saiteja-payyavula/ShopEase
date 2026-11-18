import type { NextRequest } from "next/server";
import { prisma } from "../../../lib/prisma";
import {
  assertSameOrigin,
  errorResponse,
  jsonResponse,
  publicUser,
  readJson,
} from "../../../lib/api/http";
import { hashPassword } from "../../../lib/api/auth/password";
import { createSession, setSessionCookie } from "../../../lib/api/auth/session";
import { signupSchema } from "../../../lib/api/schemas";

export async function POST(request: NextRequest) {
  try {
    assertSameOrigin(request);
    const input = await readJson(request, signupSchema);
    const user = await prisma.user.create({
      data: {
        name: input.name,
        email: input.email,
        phone: input.phone || null,
        passwordHash: await hashPassword(input.password),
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
    const session = await createSession(user.id);
    const response = jsonResponse({ user: publicUser(user) }, 201);
    setSessionCookie(response, session.token, session.expiresAt);
    return response;
  } catch (error) {
    return errorResponse(error);
  }
}
