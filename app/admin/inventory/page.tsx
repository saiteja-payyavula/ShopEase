import { Suspense } from "react";
import type { Metadata } from "next";
import { AdminPageGuard } from "../../components/admin/admin-page-guard";
import { AdminInventory } from "../../components/admin/admin-inventory";

export const metadata: Metadata = { title: "Inventory" };

export default function AdminInventoryRoute() {
  return (
    <Suspense
      fallback={<p aria-busy="true" className="text-sm text-text-muted">Checking admin access...</p>}
    >
      <AdminPageGuard>
        <AdminInventory />
      </AdminPageGuard>
    </Suspense>
  );
}
