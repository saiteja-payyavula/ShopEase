import type { Metadata } from "next";
import { Suspense } from "react";
import { ProductsRoute } from "../components/products/products-route";

export const metadata: Metadata = {
  title: "Shop Products | ShopEase",
  description: "Search and filter the ShopEase catalog.",
};

export default function ProductsPage() {
  return (
    <Suspense
      fallback={
        <main
          aria-busy="true"
          className="mx-auto w-full max-w-7xl px-4 py-12 text-sm text-text-muted sm:px-6 lg:px-8"
        >
          Loading products...
        </main>
      }
    >
      <ProductsRoute />
    </Suspense>
  );
}
