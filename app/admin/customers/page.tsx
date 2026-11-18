import { Suspense } from "react";
import type { Metadata } from "next";
import { AdminPageGuard } from "../../components/admin/admin-page-guard";
import { AdminCustomers } from "../../components/admin/admin-customers";

export const metadata: Metadata = { title: "Customers" };

export default function AdminCustomersRoute() {
  return (
    <Suspense
      fallback={<p aria-busy="true" className="text-sm text-text-muted">Checking admin access...</p>}
    >
      <AdminPageGuard>
        <AdminCustomers />
      </AdminPageGuard>
    </Suspense>
  );
}
