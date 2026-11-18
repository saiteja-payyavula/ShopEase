import "server-only";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  getSessionUserFromToken,
  sessionCookieName,
} from "./api/auth/session";

export async function requireAdminPage() {
  const token = (await cookies()).get(sessionCookieName)?.value;
  const user = await getSessionUserFromToken(token);

  if (!user) {
    redirect("/login?next=%2Fadmin");
  }
  if (user.role !== "ADMIN") {
    redirect("/");
  }

  return { id: user.id, name: user.name, role: user.role };
}
