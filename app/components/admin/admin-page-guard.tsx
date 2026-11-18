import "server-only";

import type { ReactNode } from "react";
import { requireAdminPage } from "../../lib/admin-page";

export async function AdminPageGuard({
  children,
}: {
  children: ReactNode;
}) {
  await requireAdminPage();
  return children;
}
