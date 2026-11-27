"use client";

import { useCallback, useEffect, useState } from "react";
import { fetchApiData, toListingProduct, type ProductListResponse } from "../../lib/catalog-client";
import { useCart } from "../cart/cart-provider";
import { ProductCard } from "../products/product-card";
import type { ListingProduct } from "../products/product-data";
import { StorefrontIcon } from "../storefront-icons";
import { isFeatureEnabled } from "../../lib/storefront-features";

function ProductSection({
  title,
  eyebrow,
  products,
  isLoading,
  error,
  onRetry,
  onAddToCart,
  notice,
  noticeIsError = false,
}: {
  title: string;
  eyebrow?: string;
  products: ListingProduct[];
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
  onAddToCart: (product: ListingProduct) => void;
  notice: string;
  noticeIsError?: boolean;
}) {
  return (
    <section className="mx-auto w-full max-w-7xl px-4 pb-12 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          {eyebrow && (
            <span className="mb-1 block text-[11px] font-bold uppercase tracking-[0.16em] text-primary">
              {eyebrow}
            </span>
          )}
          <h2 className="font-display text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            {title}
          </h2>
          {notice && (
            <p
              aria-live={noticeIsError ? "assertive" : "polite"}
              className={`mt-2 text-sm ${
                noticeIsError ? "text-feedback-danger" : "text-feedback-success"
              }`}
              role={noticeIsError ? "alert" : "status"}
            >
              {notice}
            </p>
          )}
        </div>
        {eyebrow && (
          <Link
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary transition-colors hover:text-primary-hover shrink-0"
            href="/products"
            prefetch={false}
          >
            View All
            <StorefrontIcon className="size-4" name="arrow-right" />
          </Link>
        )}
      </div>

      {isLoading ? (
        <div
          aria-busy="true"
          className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4"
          role="status"
        >
          {Array.from({ length: 4 }, (_, index) => (
            <div
              className="aspect-[4/5] animate-pulse rounded-xl bg-surface-container-low"
              key={index}
            />
          ))}
          <span className="sr-only">Loading products...</span>
        </div>
      ) : error ? (
        <div className="rounded-xl bg-surface-card px-5 py-8 text-center shadow-sm">
          <p className="text-sm text-feedback-danger" role="alert">
            {error}
          </p>
          <button
            className="mt-3 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-hover"
            onClick={onRetry}
            type="button"
          >
            <StorefrontIcon className="size-4" name="arrow-right" />
            Try again
          </button>
        </div>
      ) : products.length === 0 ? (
        <p className="rounded-xl bg-surface-card px-5 py-8 text-center text-sm text-text-muted shadow-sm">
          No products are available in this section right now.
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              onAddToCart={onAddToCart}
              product={product}
            />
          ))}
        </div>
      )}
    </section>
  );
}

import Link from "next/link";

export function HomeCatalogSections() {
  const [products, setProducts] = useState<ListingProduct[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [settledAttempt, setSettledAttempt] = useState(-1);
  const isLoading = settledAttempt !== attempt;
  const [notice, setNotice] = useState("");
  const [noticeIsError, setNoticeIsError] = useState(false);
  const { addItem } = useCart();

  useEffect(() => {
    const controller = new AbortController();
    fetchApiData<ProductListResponse>(
      "/api/products?sort=popular&page=1&pageSize=100",
      controller.signal,
    )
      .then((result) => {
        if (!controller.signal.aborted) {
          setProducts(result.items.map(toListingProduct));
          setError(null);
        }
      })
      .catch((reason: unknown) => {
        if (!controller.signal.aborted) {
          setError(
            reason instanceof Error
              ? reason.message
              : "Products could not be loaded.",
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setSettledAttempt(attempt);
      });

    return () => controller.abort();
  }, [attempt]);

  const retry = useCallback(() => setAttempt((value) => value + 1), []);
  const addToCart = useCallback(
    async (product: ListingProduct) => {
      const error = await addItem(product);
      setNoticeIsError(Boolean(error));
      setNotice(error ?? `${product.name} added to your cart.`);
    },
    [addItem],
  );
  const featured = products.slice(0, 4);
  const deals = products
    .filter(
      (product) =>
        product.originalPrice !== undefined &&
        product.originalPrice > product.price,
    )
    .slice(0, 4);
  const trending = products.slice(4, 8);

  return (
    <>
      <ProductSection
        eyebrow="Handpicked for You"
        error={error}
        isLoading={isLoading}
        notice={notice}
        noticeIsError={noticeIsError}
        onAddToCart={addToCart}
        onRetry={retry}
        products={featured}
        title="Featured Products"
      />
      {isFeatureEnabled("flashDeals") && (
        <ProductSection
          eyebrow="Limited Time Offer"
          error={error}
          isLoading={isLoading}
          notice=""
          onAddToCart={addToCart}
          onRetry={retry}
          products={deals}
          title="Flash Deals of the Day"
        />
      )}
      <ProductSection
        eyebrow="Top Selected Merchandise"
        error={error}
        isLoading={isLoading}
        notice=""
        onAddToCart={addToCart}
        onRetry={retry}
        products={trending}
        title="Trending & Best Sellers"
      />
    </>
  );
}