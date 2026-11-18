import { Suspense } from "react";
import type { Metadata } from "next";
import { AdminPageGuard } from "../../components/admin/admin-page-guard";
import { AdminOrders } from "../../components/admin/admin-orders";

export const metadata: Metadata = { title: "Orders" };

export default function AdminOrdersRoute() {
  return (
    <Suspense
      fallback={<p aria-busy="true" className="text-sm text-text-muted">Checking admin access...</p>}
    >
      <AdminPageGuard>
        <AdminOrders />
      </AdminPageGuard>
    </Suspense>
  );
}
