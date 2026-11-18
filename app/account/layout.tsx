import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import type { ReactNode } from "react";
import {
  getSessionUserFromToken,
  sessionCookieName,
} from "../lib/api/auth/session";

export const instant = false;

export default async function AccountLayout({
  children,
}: {
  children: ReactNode;
}) {
  await connection();
  const token = (await cookies()).get(sessionCookieName)?.value;
  const user = await getSessionUserFromToken(token);
  if (!user) {
    redirect("/login?next=%2Faccount");
  }
  return children;
}
