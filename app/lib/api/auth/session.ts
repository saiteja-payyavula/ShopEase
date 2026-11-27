import { createHash, randomBytes } from "node:crypto";
import type { NextRequest, NextResponse } from "next/server";
import { ApiError } from "../http";
import { prisma } from "../../prisma";

export const sessionCookieName = "shopease_session";
const sessionDurationSeconds = 60 * 60 * 24 * 7;

function hashSessionToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export async function createSession(userId: string) {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + sessionDurationSeconds * 1000);
  await prisma.authSession.create({
    data: {
      tokenHash: hashSessionToken(token),
      userId,
      expiresAt,
    },
  });
  return { token, expiresAt };
}

export function setSessionCookie(
  response: NextResponse,
  token: string,
  expiresAt: Date,
) {
  response.cookies.set(sessionCookieName, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
}

export async function getSessionUserFromToken(token: string | undefined) {
  if (!token || token.length > 100) {
    return null;
  }

  const session = await prisma.authSession.findFirst({
    where: {
      tokenHash: hashSessionToken(token),
      expiresAt: { gt: new Date() },
      revokedAt: null,
    },
    select: {
      user: {
        select: {
          id: true,
          email: true,
          name: true,
          phone: true,
          role: true,
          createdAt: true,
        },
      },
    },
  });
  return session?.user ?? null;
}

export async function getSessionUser(request: NextRequest) {
  return getSessionUserFromToken(
    request.cookies.get(sessionCookieName)?.value,
  );
}

export async function requireUser(request: NextRequest) {
  const user = await getSessionUser(request);
  if (!user) {
    throw new ApiError("Authentication is required.", 401, "UNAUTHENTICATED");
  }
  return user;
}

export async function requireAdmin(request: NextRequest) {
  const user = await requireUser(request);
  if (user.role !== "ADMIN") {
    throw new ApiError("Administrator access is required.", 403, "FORBIDDEN");
  }
  return user;
}

export async function revokeSession(request: NextRequest) {
  const token = request.cookies.get(sessionCookieName)?.value;
  if (token && token.length <= 100) {
    await prisma.authSession.updateMany({
      where: {
        tokenHash: hashSessionToken(token),
        revokedAt: null,
      },
      data: { revokedAt: new Date() },
    });
  }
}

export function clearSessionCookie(response: NextResponse) {
  response.cookies.set(sessionCookieName, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

const guestOrderCookiePrefix = "shopease_guest_order_";
const guestOrderDurationSeconds = 60 * 60 * 24 * 7;

export function generateGuestOrderToken(): string {
  return randomBytes(32).toString("base64url");
}

export function hashGuestOrderToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function getGuestOrderCookieName(reference: string): string {
  return `${guestOrderCookiePrefix}${reference}`;
}

export function setGuestOrderCookie(
  response: NextResponse,
  reference: string,
  token: string,
) {
  response.cookies.set(getGuestOrderCookieName(reference), token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/api/orders",
    maxAge: guestOrderDurationSeconds,
  });
}

export function getGuestOrderToken(
  request: NextRequest,
  reference: string,
): string | undefined {
  return request.cookies.get(getGuestOrderCookieName(reference))?.value;
}
