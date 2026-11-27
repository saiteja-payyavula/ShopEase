"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useCatalogCategories } from "../../lib/catalog-hooks";
import { StorefrontIcon } from "../storefront-icons";

const categoryStyles: Record<string, { tone: string; icon: ReactNode }> = {
  electronics: {
    tone: "bg-primary-light text-primary",
    icon: (
      <>
        <path d="M4 13v-1a8 8 0 0 1 16 0v1" />
        <path d="M4 13h3v7H6a2 2 0 0 1-2-2v-3Zm16 0h-3v7h1a2 2 0 0 0 2-2v-3Z" />
      </>
    ),
  },
  "fashion-apparel": {
    tone: "bg-primary-light text-primary",
    icon: <path d="m8 4 4 2 4-2 5 3-2 4-3-1v10H8V10l-3 1-2-4 5-3Z" />,
  },
  "home-living": {
    tone: "bg-primary-light text-primary",
    icon: (
      <>
        <path d="m3 11 9-8 9 8v9a1 1 0 0 1-1 1h-6v-7h-4v7H4a1 1 0 0 1-1-1v-9Z" />
        <path d="M17 5V3h3v5" />
      </>
    ),
  },
  "beauty-personal-care": {
    tone: "bg-primary-light text-primary",
    icon: (
      <>
        <path d="M12 21s-7-4.4-7-11a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 6.6-7 11-7 11Z" />
        <path d="M12 17c0-4 1.5-6.5 4-8" />
      </>
    ),
  },
  "sports-outdoors": {
    tone: "bg-primary-light text-primary",
    icon: (
      <>
        <path d="M6 9v6m12-6v6M3 10v4m18-4v4M6 12h12" />
        <path d="M6 9H4a1 1 0 0 0-1 1v4a1 1 0 0 0 1 1h2m12-6h2a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1h-2" />
      </>
    ),
  },
};

function CategoryIcon({ slug }: { slug: string }) {
  const visual = categoryStyles[slug];
  if (!visual) return <StorefrontIcon className="size-7" name="shopping-bag" />;

  return (
    <svg
      aria-hidden="true"
      className="size-7"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.7"
      viewBox="0 0 24 24"
    >
      {visual.icon}
    </svg>
  );
}

export function HomeCategorySection() {
  const { categories, isLoading, error, retry } = useCatalogCategories();

  return (
    <section className="mx-auto w-full max-w-7xl px-4 pb-12 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="mb-1 block text-[11px] font-bold uppercase tracking-[0.16em] text-primary">
            Curated Collections
          </span>
          <h2 className="font-display text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            Shop by Category
          </h2>
          <p className="mt-1 text-sm text-text-muted">
            Find something you&apos;ll love in every collection.
          </p>
        </div>
        <Link
          className="inline-flex items-center gap-2 text-sm font-semibold text-primary transition-colors hover:text-primary-hover shrink-0"
          href="/products"
          prefetch={false}
        >
          Browse All Categories
          <StorefrontIcon className="size-4" name="arrow-right" />
        </Link>
      </div>

      {isLoading ? (
        <div
          aria-busy="true"
          className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5"
          role="status"
        >
          {Array.from({ length: 5 }, (_, index) => (
            <div
              className="min-h-36 animate-pulse rounded-xl bg-surface-container-low"
              key={index}
            />
          ))}
          <span className="sr-only">Loading categories...</span>
        </div>
      ) : error ? (
        <div className="rounded-xl bg-surface-card px-5 py-8 text-center shadow-sm">
          <p className="text-sm text-feedback-danger" role="alert">
            {error}
          </p>
          <button
            className="mt-3 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-hover"
            onClick={retry}
            type="button"
          >
            Try again
          </button>
        </div>
      ) : categories.length === 0 ? (
        <p className="rounded-xl bg-surface-card px-5 py-8 text-center text-sm text-text-muted">
          Categories will appear here when available.
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
          {categories.map((category) => {
            const count =
              category.productCount +
              category.children.reduce(
                (total, child) => total + child.productCount,
                0,
              );
            const tone =
              categoryStyles[category.slug]?.tone ??
              "bg-surface-container-high text-on-surface-variant";

            return (
              <Link
                className="group flex min-h-36 flex-col items-center justify-center rounded-xl bg-surface-card p-4 text-center shadow-sm transition-all duration-300 hover:shadow-md hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-2"
                href={`/products?category=${encodeURIComponent(category.slug)}`}
                key={category.id}
                prefetch={false}
              >
                <span
                  className={`mb-3 flex size-14 items-center justify-center rounded-full transition-transform group-hover:scale-105 ${tone}`}
                >
                  <CategoryIcon slug={category.slug} />
                </span>
                <span className="text-sm font-semibold leading-5 text-foreground transition-colors group-hover:text-primary">
                  {category.name}
                </span>
                <span className="mt-1 text-xs text-text-muted">
                  {new Intl.NumberFormat("en-IN").format(count)} items
                </span>
              </Link>
            );
          })}
        </div>
      )}
    </section>
  );
}