import { Suspense } from "react";
import type { Metadata } from "next";
import { AdminPageGuard } from "../../../components/admin/admin-page-guard";
import { AdminOrderDetail } from "../../../components/admin/admin-order-detail";

export const metadata: Metadata = { title: "Order Details" };

async function AdminOrderDetailContent({
  params,
}: {
  params: Promise<{ reference: string }>;
}) {
  const { reference } = await params;
  return (
    <AdminPageGuard>
      <AdminOrderDetail reference={reference} />
    </AdminPageGuard>
  );
}

export default function AdminOrderDetailRoute({
  params,
}: {
  params: Promise<{ reference: string }>;
}) {
  return (
    <Suspense
      fallback={<p aria-busy="true" className="py-12 text-sm text-text-muted">Loading order details...</p>}
    >
      <AdminOrderDetailContent params={params} />
    </Suspense>
  );
}
