"use client";

import Link from "next/link";
import { useCatalogCategories } from "../lib/catalog-hooks";
import { StorefrontIcon } from "./storefront-icons";

export function CatalogCategorySelect() {
  const { categories, isLoading } = useCatalogCategories();

  return (
    <select
      aria-label="Product category"
      className="hidden h-full max-w-36 shrink-0 cursor-pointer border-r border-border-subtle bg-surface-container px-3 text-xs font-medium text-foreground outline-none sm:block"
      defaultValue=""
      name="category"
    >
      <option value="">All Categories</option>
      {categories.map((category) => (
        <option key={category.slug} value={category.slug}>
          {category.name}
        </option>
      ))}
      {isLoading && <option disabled>Loading categories...</option>}
    </select>
  );
}

export function CatalogCategoryNavigation() {
  const { categories, isLoading, error, retry } = useCatalogCategories();

  return (
    <div className="border-t border-border-subtle">
      <nav
        aria-label="Shop departments"
        className="mx-auto flex h-11 w-full min-w-0 max-w-7xl items-center gap-5 overflow-x-auto px-4 sm:px-6 lg:gap-7 lg:px-8"
      >
        <Link
          className="inline-flex shrink-0 items-center gap-2 text-xs font-semibold text-primary transition-colors hover:text-primary-container"
          href="/products"
          prefetch={false}
        >
          <StorefrontIcon className="size-4" name="menu" />
          <span>All Departments</span>
          <StorefrontIcon className="size-3.5" name="chevron-down" />
        </Link>
        <span aria-hidden="true" className="h-5 w-px shrink-0 bg-border-subtle" />
        {isLoading && (
          <span className="text-xs text-text-muted" role="status">
            Loading departments...
          </span>
        )}
        {error && (
          <span className="inline-flex items-center gap-2 text-xs text-feedback-danger" role="alert">
            Departments could not be loaded.
            <button className="underline" onClick={retry} type="button">
              Retry
            </button>
          </span>
        )}
        {!isLoading && !error && (
          <div className="flex items-center gap-5 whitespace-nowrap lg:gap-7">
            {categories.map((category) => (
              <Link
                className="shrink-0 text-xs text-on-surface-variant transition-colors hover:text-primary"
                href={`/products?category=${encodeURIComponent(category.slug)}`}
                key={category.slug}
                prefetch={false}
              >
                {category.name}
              </Link>
            ))}
          </div>
        )}
      </nav>
    </div>
  );
}
