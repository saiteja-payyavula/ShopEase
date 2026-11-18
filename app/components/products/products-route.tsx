"use client";

import { useSearchParams } from "next/navigation";
import { ProductListingPage } from "./product-listing-page";

export function ProductsRoute() {
  const searchParams = useSearchParams();
  const query = (searchParams.get("q") ?? "").trim();
  const category = searchParams.get("category") ?? "";
  const onSale = searchParams.get("onSale") === "true";

  return (
    <ProductListingPage
      initialCategory={category}
      initialQuery={query}
      initialSale={onSale}
      key={`${category}:${query}:${onSale}`}
    />
  );
}
