import { Suspense } from "react";
import type { Metadata } from "next";
import { OrderDetailPage } from "../../components/orders/order-detail-page";

export const metadata: Metadata = {
  title: "Order Details | ShopEase",
  description: "Track your ShopEase order and review its details.",
};

async function OrderDetailsContent({
  params,
}: {
  params: Promise<{ reference: string }>;
}) {
  const { reference } = await params;
  return <OrderDetailPage reference={reference} />;
}

export default function OrderDetailsRoute({
  params,
}: {
  params: Promise<{ reference: string }>;
}) {
  return (
    <Suspense
      fallback={
        <main
          aria-busy="true"
          className="mx-auto min-h-[50vh] max-w-5xl px-4 py-12 text-sm text-text-muted sm:px-6"
        >
          Loading order details...
        </main>
      }
    >
      <OrderDetailsContent params={params} />
    </Suspense>
  );
}
