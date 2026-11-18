import { Suspense } from "react";
import type { Metadata } from "next";
import { AdminPageGuard } from "../components/admin/admin-page-guard";
import { AdminOverview } from "../components/admin/admin-overview";

export const metadata: Metadata = {
  title: "Admin Overview | ShopEase",
  description: "Manage the ShopEase frontend demo.",
};

export default function AdminOverviewRoute() {
  return (
    <Suspense
      fallback={<p aria-busy="true" className="text-sm text-text-muted">Checking admin access...</p>}
    >
      <AdminPageGuard>
        <AdminOverview />
      </AdminPageGuard>
    </Suspense>
  );
}
