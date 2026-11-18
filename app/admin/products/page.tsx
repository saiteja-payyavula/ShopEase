import { Suspense } from "react";
import type { Metadata } from "next";
import { AdminPageGuard } from "../../components/admin/admin-page-guard";
import { AdminProducts } from "../../components/admin/admin-products";

export const metadata: Metadata = { title: "Products" };

export default function AdminProductsRoute() {
  return (
    <Suspense
      fallback={<p aria-busy="true" className="text-sm text-text-muted">Checking admin access...</p>}
    >
      <AdminPageGuard>
        <AdminProducts />
      </AdminPageGuard>
    </Suspense>
  );
}
