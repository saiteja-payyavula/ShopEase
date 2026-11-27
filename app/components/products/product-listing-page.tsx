"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { formatPrice } from "../../lib/format-price";
import {
  fetchApiData,
  toListingProduct,
  type ProductListResponse,
} from "../../lib/catalog-client";
import { useCatalogCategories } from "../../lib/catalog-hooks";
import { useCart } from "../cart/cart-provider";
import { StorefrontIcon } from "../storefront-icons";
import { ProductCard } from "./product-card";
import type { ListingProduct } from "./product-data";

const PAGE_SIZE = 8;
const MAX_PRICE = 50000;

type SortOption =
  | "featured"
  | "price-asc"
  | "price-desc"
  | "popularity"
  | "rating";
type PriceRange = { minimum: number; maximum: number };

type ProductFiltersProps = {
  categories: { name: string; slug: string; count: number }[];
  brands: { name: string; count: number }[];
  features: string[];
  selectedCategories: string[];
  selectedBrands: string[];
  selectedFeatures: string[];
  minimumRating: number;
  inStockOnly: boolean;
  onSaleOnly: boolean;
  minimumPriceInput: string;
  maximumPriceInput: string;
  priceError: string;
  onCategoryToggle: (category: string) => void;
  onBrandToggle: (brand: string) => void;
  onFeatureToggle: (feature: string) => void;
  onMinimumRatingChange: (rating: number) => void;
  onInStockChange: (enabled: boolean) => void;
  onSaleChange: (enabled: boolean) => void;
  onMinimumPriceChange: (value: string) => void;
  onMaximumPriceChange: (value: string) => void;
  onPriceSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onClear: () => void;
};

function ProductFilters({
  categories,
  brands,
  features,
  selectedCategories,
  selectedBrands,
  selectedFeatures,
  minimumRating,
  inStockOnly,
  onSaleOnly,
  minimumPriceInput,
  maximumPriceInput,
  priceError,
  onCategoryToggle,
  onBrandToggle,
  onFeatureToggle,
  onMinimumRatingChange,
  onInStockChange,
  onSaleChange,
  onMinimumPriceChange,
  onMaximumPriceChange,
  onPriceSubmit,
  onClear,
}: ProductFiltersProps) {
  return (
    <div className="flex flex-col gap-6 rounded-xl bg-surface-card p-4 shadow-sm sm:p-5">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 font-display text-lg font-semibold text-foreground">
          <StorefrontIcon className="size-5 text-primary" name="menu" />
          Filters
        </h2>
        <button
          className="text-xs font-medium text-primary underline-offset-2 hover:underline"
          onClick={onClear}
          type="button"
        >
          Clear All
        </button>
      </div>

      <fieldset className="space-y-3">
        <legend className="text-[10px] font-bold uppercase tracking-wider text-text-muted">
          Categories
        </legend>
        {categories.map(({ name, slug, count }) => (
          <label
            className="flex cursor-pointer items-center justify-between gap-3 text-xs text-on-surface-variant"
            key={slug}
          >
            <span className="flex items-center gap-2">
              <input
                checked={selectedCategories.includes(slug)}
                className="size-4 accent-primary"
                onChange={() => onCategoryToggle(slug)}
                type="checkbox"
              />
              {name}
            </span>
            <span className="text-[10px] text-text-muted">{count}</span>
          </label>
        ))}
      </fieldset>

      <form className="space-y-3" onSubmit={onPriceSubmit}>
        <label className="block text-[10px] font-bold uppercase tracking-wider text-foreground">
          Price Range (INR)
        </label>
        <div className="grid grid-cols-[1fr_auto_1fr_auto] items-center gap-2">
          <label className="flex min-w-0 items-center rounded-lg bg-surface-container-low px-2">
            <span className="mr-1 text-xs text-text-muted">₹</span>
            <input
              aria-label="Minimum price in rupees"
              className="h-9 min-w-0 w-full bg-transparent text-xs text-foreground outline-none"
              max={MAX_PRICE}
              min={0}
              onChange={(event) => onMinimumPriceChange(event.target.value)}
              type="number"
              value={minimumPriceInput}
            />
          </label>
          <span className="text-xs text-text-muted">to</span>
          <label className="flex min-w-0 items-center rounded-lg bg-surface-container-low px-2">
            <span className="mr-1 text-xs text-text-muted">₹</span>
            <input
              aria-label="Maximum price in rupees"
              className="h-9 min-w-0 w-full bg-transparent text-xs text-foreground outline-none"
              max={MAX_PRICE}
              min={0}
              onChange={(event) => onMaximumPriceChange(event.target.value)}
              type="number"
              value={maximumPriceInput}
            />
          </label>
          <button
            className="h-9 rounded-lg bg-primary px-3 text-xs font-semibold text-white transition-colors hover:bg-primary-container"
            type="submit"
          >
            Go
          </button>
        </div>
        <p className="text-[10px] text-text-muted">
          Up to {formatPrice(MAX_PRICE)}
        </p>
        {priceError && (
          <p className="text-xs text-feedback-danger" role="alert">
            {priceError}
          </p>
        )}
      </form>

      {brands.length > 0 && (
        <fieldset className="space-y-3">
          <legend className="text-[10px] font-bold uppercase tracking-wider text-foreground">
            Brand
          </legend>
          <div className="max-h-44 space-y-3 overflow-y-auto pr-1">
            {brands.map(({ name, count }) => (
              <label
                className="flex cursor-pointer items-center justify-between gap-3 text-xs text-on-surface-variant"
                key={name}
              >
                <span className="flex items-center gap-2">
                  <input
                    checked={selectedBrands.includes(name)}
                    className="size-4 accent-primary"
                    onChange={() => onBrandToggle(name)}
                    type="checkbox"
                  />
                  {name}
                </span>
                <span className="text-[10px] text-text-muted">{count}</span>
              </label>
            ))}
          </div>
        </fieldset>
      )}

      <fieldset className="space-y-3">
        <legend className="text-[10px] font-bold uppercase tracking-wider text-foreground">
          Customer Rating
        </legend>
        {[4, 3].map((rating) => (
          <label
            className="flex cursor-pointer items-center gap-2 text-xs text-on-surface-variant"
            key={rating}
          >
            <input
              checked={minimumRating === rating}
              className="size-4 accent-primary"
              name="minimum-rating"
              onChange={() => onMinimumRatingChange(rating)}
              type="radio"
            />
            <span className="text-primary" aria-hidden="true">
              {"★".repeat(rating)}
              <span className="text-surface-container-high">
                {"★".repeat(5 - rating)}
              </span>
            </span>
            &amp; Up
          </label>
        ))}
        {minimumRating > 0 && (
          <button
            className="text-[10px] text-primary underline"
            onClick={() => onMinimumRatingChange(0)}
            type="button"
          >
            Any rating
          </button>
        )}
      </fieldset>

      <fieldset className="space-y-3">
        <legend className="text-[10px] font-bold uppercase tracking-wider text-foreground">
          Availability &amp; Offers
        </legend>
        <label className="flex cursor-pointer items-center gap-2 text-xs text-on-surface-variant">
          <input
            checked={inStockOnly}
            className="size-4 accent-primary"
            onChange={(event) => onInStockChange(event.target.checked)}
            type="checkbox"
          />
          In Stock Only
        </label>
        <label className="flex cursor-pointer items-center gap-2 text-xs text-on-surface-variant">
          <input
            checked={onSaleOnly}
            className="size-4 accent-primary"
            onChange={(event) => onSaleChange(event.target.checked)}
            type="checkbox"
          />
          On Sale / Discount
        </label>
      </fieldset>

      {features.length > 0 && (
        <fieldset className="space-y-3">
          <legend className="text-[10px] font-bold uppercase tracking-wider text-foreground">
            Features
          </legend>
          {features.map((feature) => (
            <label
              className="flex cursor-pointer items-center gap-2 text-xs text-on-surface-variant"
              key={feature}
            >
              <input
                checked={selectedFeatures.includes(feature)}
                className="size-4 accent-primary"
                onChange={() => onFeatureToggle(feature)}
                type="checkbox"
              />
              {feature}
            </label>
          ))}
        </fieldset>
      )}
    </div>
  );
}

export function ProductListingPage({
  initialCategory,
  initialQuery,
  initialSale,
}: {
  initialCategory: string;
  initialQuery: string;
  initialSale: boolean;
}) {
  const [query, setQuery] = useState(initialQuery);
  const [debouncedQuery, setDebouncedQuery] = useState(initialQuery);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [selectedFeatures, setSelectedFeatures] = useState<string[]>([]);
  const [minimumPriceInput, setMinimumPriceInput] = useState("0");
  const [maximumPriceInput, setMaximumPriceInput] = useState(
    String(MAX_PRICE),
  );
  const [appliedPriceRange, setAppliedPriceRange] = useState<PriceRange>({
    minimum: 0,
    maximum: MAX_PRICE,
  });
  const [priceError, setPriceError] = useState("");
  const [minimumRating, setMinimumRating] = useState(0);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [onSaleOnly, setOnSaleOnly] = useState(initialSale);
  const [sortBy, setSortBy] = useState<SortOption>("featured");
  const [currentPage, setCurrentPage] = useState(1);
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [cartNotice, setCartNotice] = useState("");
  const [cartNoticeIsError, setCartNoticeIsError] = useState(false);
  const [products, setProducts] = useState<ListingProduct[]>([]);
  const [loadedRequestKey, setLoadedRequestKey] = useState<string | null>(null);
  const [requestError, setRequestError] = useState<{
    key: string;
    message: string;
  } | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const {
    categories,
    error: categoriesError,
    retry: retryCategories,
  } = useCatalogCategories();
  const { addItem, itemCount } = useCart();

  useEffect(() => {
    const timeoutId = window.setTimeout(
      () => setDebouncedQuery(query.trim()),
      300,
    );
    return () => window.clearTimeout(timeoutId);
  }, [query]);

  const categoryOptions = useMemo(() => {
    const allChildren = categories.flatMap((category) => category.children);
    const selectedCategory = categories.find(
      (category) => category.slug === initialCategory,
    );
    const matchingChild = allChildren.find(
      (category) => category.slug === initialCategory,
    );
    const available = selectedCategory
      ? selectedCategory.children
      : matchingChild
        ? [matchingChild]
        : allChildren;
    return available.map((category) => ({
      name: category.name,
      slug: category.slug,
      count: category.productCount,
    }));
  }, [categories, initialCategory]);

  const brandOptions = useMemo(
    () =>
      [...new Set(products.map((product) => product.brand))]
        .sort((first, second) => first.localeCompare(second))
        .map((name) => ({
          name,
          count: products.filter((product) => product.brand === name).length,
        })),
    [products],
  );
  const availableFeatures = useMemo(
    () => [...new Set(products.flatMap((product) => product.features))].sort(),
    [products],
  );

  const productsQuery = useMemo(() => {
    const params = new URLSearchParams();
    if (debouncedQuery) params.set("q", debouncedQuery);

    const categoriesToFetch =
      selectedCategories.length > 0
        ? selectedCategories
        : initialCategory
          ? [initialCategory]
          : [];
    if (categoriesToFetch.length > 0) {
      params.set("category", categoriesToFetch.join(","));
    }

    if (appliedPriceRange.minimum > 0) {
      params.set("minPrice", String(appliedPriceRange.minimum));
    }
    if (appliedPriceRange.maximum < MAX_PRICE) {
      params.set("maxPrice", String(appliedPriceRange.maximum));
    }
    if (minimumRating > 0) params.set("minRating", String(minimumRating));
    if (inStockOnly) params.set("inStock", "true");
    if (onSaleOnly) params.set("onSale", "true");
    if (selectedFeatures.length > 0) {
      params.set("features", selectedFeatures.join(","));
    }

    const sort = {
      featured: "popular",
      "price-asc": "price_asc",
      "price-desc": "price_desc",
      popularity: "popular",
      rating: "rating",
    } satisfies Record<SortOption, string>;
    params.set("sort", sort[sortBy]);
    params.set("page", "1");
    params.set("pageSize", "100");
    return params.toString();
  }, [
    appliedPriceRange,
    debouncedQuery,
    initialCategory,
    inStockOnly,
    minimumRating,
    onSaleOnly,
    selectedCategories,
    selectedFeatures,
    sortBy,
  ]);

  const requestKey = `${productsQuery}:${retryCount}`;
  const error =
    requestError?.key === requestKey ? requestError.message : null;
  const isLoading = loadedRequestKey !== requestKey && error === null;

  useEffect(() => {
    const controller = new AbortController();
    fetchApiData<ProductListResponse>(
      `/api/products?${productsQuery}`,
      controller.signal,
    )
      .then((result) => {
        if (!controller.signal.aborted) {
          setProducts(result.items.map(toListingProduct));
          setRequestError(null);
        }
      })
      .catch((reason: unknown) => {
        if (!controller.signal.aborted) {
          setRequestError({
            key: requestKey,
            message:
              reason instanceof Error
                ? reason.message
                : "Products could not be loaded.",
          });
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoadedRequestKey(requestKey);
      });

    return () => controller.abort();
  }, [productsQuery, requestKey]);

  const filteredProducts = useMemo(() => {
    return products.filter(
      (product) =>
        (selectedBrands.length === 0 ||
          selectedBrands.includes(product.brand)) &&
        (!onSaleOnly ||
          (product.originalPrice !== undefined &&
            product.originalPrice > product.price)),
    );
  }, [onSaleOnly, products, selectedBrands]);

  const pageCount = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, pageCount);
  const visibleProducts = filteredProducts.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  );
  const priceRangeIsActive =
    appliedPriceRange.minimum > 0 || appliedPriceRange.maximum < MAX_PRICE;
  const activeFilterCount =
    selectedCategories.length +
    selectedBrands.length +
    selectedFeatures.length +
    (priceRangeIsActive ? 1 : 0) +
    (minimumRating > 0 ? 1 : 0) +
    (inStockOnly ? 1 : 0) +
    (onSaleOnly ? 1 : 0);

  function toggleValue(
    value: string,
    values: string[],
    setValues: (update: (current: string[]) => string[]) => void,
  ) {
    setValues((current) =>
      current.includes(value)
        ? current.filter((item) => item !== value)
        : [...current, value],
    );
    setCurrentPage(1);
  }

  function clearPriceRange() {
    setMinimumPriceInput("0");
    setMaximumPriceInput(String(MAX_PRICE));
    setAppliedPriceRange({ minimum: 0, maximum: MAX_PRICE });
    setPriceError("");
    setCurrentPage(1);
  }

  function handlePriceSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const minimum =
      minimumPriceInput.trim() === "" ? 0 : Number(minimumPriceInput);
    const maximum =
      maximumPriceInput.trim() === "" ? MAX_PRICE : Number(maximumPriceInput);

    if (
      !Number.isFinite(minimum) ||
      !Number.isFinite(maximum) ||
      minimum < 0 ||
      maximum < 0 ||
      minimum > maximum ||
      maximum > MAX_PRICE
    ) {
      setPriceError(
        `Enter a valid range between ₹0 and ${formatPrice(MAX_PRICE)}.`,
      );
      return;
    }

    setPriceError("");
    setAppliedPriceRange({ minimum, maximum });
    setCurrentPage(1);
  }

  function clearFilters() {
    setSelectedCategories([]);
    setSelectedBrands([]);
    setSelectedFeatures([]);
    setMinimumRating(0);
    setInStockOnly(false);
    setOnSaleOnly(false);
    setSortBy("featured");
    clearPriceRange();
  }

  async function addToCart(product: ListingProduct) {
    const error = await addItem(product);
    setCartNoticeIsError(Boolean(error));
    setCartNotice(error ?? `${product.name} added to your cart.`);
  }

  const filterProps: ProductFiltersProps = {
    categories: categoryOptions,
    brands: brandOptions,
    features: availableFeatures,
    selectedCategories,
    selectedBrands,
    selectedFeatures,
    minimumRating,
    inStockOnly,
    onSaleOnly,
    minimumPriceInput,
    maximumPriceInput,
    priceError,
    onCategoryToggle: (category) =>
      toggleValue(category, selectedCategories, setSelectedCategories),
    onBrandToggle: (brand) =>
      toggleValue(brand, selectedBrands, setSelectedBrands),
    onFeatureToggle: (feature) =>
      toggleValue(feature, selectedFeatures, setSelectedFeatures),
    onMinimumRatingChange: (rating) => {
      setMinimumRating(rating);
      setCurrentPage(1);
    },
    onInStockChange: (enabled) => {
      setInStockOnly(enabled);
      setCurrentPage(1);
    },
    onSaleChange: (enabled) => {
      setOnSaleOnly(enabled);
      setCurrentPage(1);
    },
    onMinimumPriceChange: (value) => {
      setMinimumPriceInput(value);
      setPriceError("");
    },
    onMaximumPriceChange: (value) => {
      setMaximumPriceInput(value);
      setPriceError("");
    },
    onPriceSubmit: handlePriceSubmit,
    onClear: clearFilters,
  };

  const selectedRoot = categories.find(
    (category) => category.slug === initialCategory,
  );
  const selectedSubcategory = categories
    .flatMap((category) => category.children)
    .find((category) => category.slug === initialCategory);
  const departmentTitle =
    selectedRoot?.name ??
    selectedSubcategory?.name ??
    (initialSale ? "Deals & Discounts" : "All Products");
  const title = query ? `Results for “${query}”` : departmentTitle;
  const description = `${filteredProducts.length} products in this collection.`;
  const firstProductNumber =
    filteredProducts.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1;
  const lastProductNumber = Math.min(safePage * PAGE_SIZE, filteredProducts.length);

  return (
    <main className="min-h-screen bg-background">
      <section className="bg-surface-container-low px-4 py-6 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-4">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 text-xs text-text-muted"
          >
            <span>Home</span>
            <span aria-hidden="true">›</span>
            <span>Products</span>
            <span aria-hidden="true">›</span>
            <span aria-current="page" className="font-medium text-foreground">
              {title}
            </span>
          </nav>
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-primary">
                {initialCategory ? "Curated Collection" : "ShopEase Catalog"}
              </span>
              <h1 className="mt-1 font-display text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                {title}
              </h1>
              <p className="mt-2 max-w-2xl text-sm text-text-muted">
                {description}
                <span className="ml-1 font-medium text-foreground">
                  (Showing {filteredProducts.length} results)
                </span>
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="mb-5 flex flex-col gap-3 rounded-xl bg-surface-card p-3 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-4">
          <div className="flex items-center justify-between gap-3">
            <button
              aria-controls="mobile-catalog-filters"
              aria-expanded={showMobileFilters}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-surface-container-low px-3 text-xs font-semibold text-foreground transition-colors hover:bg-surface-container lg:hidden"
              onClick={() => setShowMobileFilters((shown) => !shown)}
              type="button"
            >
              <StorefrontIcon className="size-4" name="menu" />
              Filters
              {activeFilterCount > 0 && (
                <span className="flex size-5 items-center justify-center rounded-full bg-primary text-[10px] text-white">
                  {activeFilterCount}
                </span>
              )}
            </button>
            <span className="hidden text-xs text-text-muted sm:block">
              Active filters:{" "}
              <strong className="font-semibold text-foreground">
                {activeFilterCount}
              </strong>
            </span>
            {itemCount > 0 && (
              <span className="text-xs font-semibold text-primary">
                Cart: {itemCount}
              </span>
            )}
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <label className="flex h-10 min-w-0 items-center gap-2 rounded-lg bg-surface-container-low px-3 sm:w-64">
              <StorefrontIcon
                className="size-4 shrink-0 text-text-muted"
                name="search"
              />
              <input
                aria-label="Search catalog products"
                className="min-w-0 flex-1 bg-transparent text-xs text-foreground outline-none placeholder:text-text-muted"
                onChange={(event) => {
                  setQuery(event.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search products and brands"
                type="search"
                value={query}
              />
            </label>
            <label className="flex items-center gap-2 text-xs text-text-muted">
              <span className="shrink-0">Sort by:</span>
              <select
                aria-label="Sort products"
                className="h-10 min-w-40 rounded-lg bg-surface-container-low px-3 text-xs text-foreground outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
                onChange={(event) => {
                  const selectedSort = event.target.value;
                  if (isSortOption(selectedSort)) {
                    setSortBy(selectedSort);
                    setCurrentPage(1);
                  }
                }}
                value={sortBy}
              >
                <option value="featured">Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="popularity">Most Popular</option>
                <option value="rating">Top Rated</option>
              </select>
            </label>
          </div>
        </div>

        {cartNotice && (
          <p
            className={`mb-4 rounded-lg px-4 py-2 text-sm ${
              cartNoticeIsError
                ? "bg-feedback-danger/10 text-feedback-danger"
                : "bg-primary-light text-primary"
            }`}
            role={cartNoticeIsError ? "alert" : "status"}
          >
            {cartNotice}
          </p>
        )}

        {showMobileFilters && (
          <div className="mb-5 lg:hidden" id="mobile-catalog-filters">
            <ProductFilters {...filterProps} />
          </div>
        )}

        {categoriesError && (
          <p
            className="mb-4 flex flex-wrap items-center gap-2 rounded-lg bg-feedback-danger/10 px-4 py-3 text-sm text-feedback-danger"
            role="alert"
          >
            Categories could not be loaded.
            <button className="font-semibold underline" onClick={retryCategories} type="button">
              Retry
            </button>
          </p>
        )}

        {error && (
          <div className="mb-4 rounded-lg bg-feedback-danger/10 px-4 py-3 text-sm text-feedback-danger" role="alert">
            <p>{error}</p>
            <button
              className="mt-2 font-semibold underline"
              onClick={() => setRetryCount((count) => count + 1)}
              type="button"
            >
              Retry product loading
            </button>
          </div>
        )}
        {isLoading && products.length > 0 && (
          <p className="mb-4 text-xs text-text-muted" role="status">
            Updating products...
          </p>
        )}

        <div className="flex items-start gap-6">
          <aside className="sticky top-40 hidden max-h-[calc(100vh-11rem)] w-64 shrink-0 overflow-y-auto lg:block">
            <ProductFilters {...filterProps} />
          </aside>

          <div className="min-w-0 flex-1">
            {activeFilterCount > 0 && (
              <div className="mb-4 flex flex-wrap gap-2">
                {selectedCategories.map((category) => (
                  <FilterChip
                    key={category}
                    label={
                      categoryOptions.find((option) => option.slug === category)
                        ?.name ?? category
                    }
                    onRemove={() =>
                      toggleValue(
                        category,
                        selectedCategories,
                        setSelectedCategories,
                      )
                    }
                  />
                ))}
                {selectedBrands.map((brand) => (
                  <FilterChip
                    key={brand}
                    label={brand}
                    onRemove={() =>
                      toggleValue(brand, selectedBrands, setSelectedBrands)
                    }
                  />
                ))}
                {priceRangeIsActive && (
                  <FilterChip
                    label={`${formatPrice(appliedPriceRange.minimum)}–${formatPrice(appliedPriceRange.maximum)}`}
                    onRemove={clearPriceRange}
                  />
                )}
                {minimumRating > 0 && (
                  <FilterChip
                    label={`${minimumRating}★ & Up`}
                    onRemove={() => setMinimumRating(0)}
                  />
                )}
                {inStockOnly && (
                  <FilterChip
                    label="In Stock"
                    onRemove={() => setInStockOnly(false)}
                  />
                )}
                {onSaleOnly && (
                  <FilterChip
                    label="On Sale"
                    onRemove={() => setOnSaleOnly(false)}
                  />
                )}
                {selectedFeatures.map((feature) => (
                  <FilterChip
                    key={feature}
                    label={feature}
                    onRemove={() =>
                      toggleValue(
                        feature,
                        selectedFeatures,
                        setSelectedFeatures,
                      )
                    }
                  />
                ))}
              </div>
            )}

            {isLoading && products.length === 0 ? (
              <div
                aria-busy="true"
                className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4"
                role="status"
              >
                {Array.from({ length: PAGE_SIZE }, (_, index) => (
                  <div
                    className="aspect-[4/5] animate-pulse rounded-xl bg-surface-container-low"
                    key={index}
                  />
                ))}
                <span className="sr-only">Loading products...</span>
              </div>
            ) : error ? null : visibleProducts.length > 0 ? (
              <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
                {visibleProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    onAddToCart={addToCart}
                    product={product}
                  />
                ))}
              </div>
            ) : (
              <div className="rounded-xl bg-surface-card px-5 py-14 text-center shadow-sm">
                <h2 className="font-display text-lg font-semibold text-foreground">
                  No products found
                </h2>
                <p className="mt-2 text-sm text-text-muted">
                  Try adjusting your search or clearing the filters.
                </p>
                <button
                  className="mt-4 rounded-lg bg-primary-container px-4 py-2 text-sm font-semibold text-white hover:bg-primary"
                  onClick={clearFilters}
                  type="button"
                >
                  Clear filters
                </button>
              </div>
            )}

            <nav
              aria-label="Product pagination"
              className="mt-6 flex flex-col gap-3 rounded-xl bg-surface-card p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between"
            >
              <p className="text-xs text-text-muted">
                Showing{" "}
                <strong className="font-semibold text-foreground">
                  {firstProductNumber}–{lastProductNumber}
                </strong>{" "}
                of{" "}
                <strong className="font-semibold text-foreground">
                  {filteredProducts.length}
                </strong>{" "}
                products
              </p>
              <div className="flex items-center justify-center gap-1">
                <button
                  aria-label="Previous page"
                  className="h-9 rounded-lg bg-surface-container-low px-3 text-xs font-medium text-foreground transition-colors hover:bg-surface-container disabled:cursor-not-allowed disabled:opacity-50"
                  disabled={safePage <= 1}
                  onClick={() =>
                    setCurrentPage((page) => Math.max(1, page - 1))
                  }
                  type="button"
                >
                  Previous
                </button>
                {Array.from({ length: pageCount }, (_, index) => index + 1).map(
                  (page) => (
                    <button
                      aria-current={page === safePage ? "page" : undefined}
                      aria-label={`Page ${page}`}
                      className={`size-9 rounded-lg text-xs font-semibold transition-colors ${
                        page === safePage
                          ? "bg-primary text-white shadow-sm"
                          : "text-foreground hover:bg-surface-container"
                      }`}
                      key={page}
                      onClick={() => setCurrentPage(page)}
                      type="button"
                    >
                      {page}
                    </button>
                  ),
                )}
                <button
                  aria-label="Next page"
                  className="h-9 rounded-lg bg-surface-container px-3 text-xs font-semibold text-foreground transition-colors hover:bg-surface-container-high disabled:cursor-not-allowed disabled:opacity-50"
                  disabled={safePage >= pageCount}
                  onClick={() =>
                    setCurrentPage((page) => Math.min(pageCount, page + 1))
                  }
                  type="button"
                >
                  Next
                </button>
              </div>
            </nav>
          </div>
        </div>
      </section>
    </main>
  );
}

function FilterChip({
  label,
  onRemove,
}: {
  label: string;
  onRemove: () => void;
}) {
  return (
    <button
      className="inline-flex items-center gap-1 rounded-full bg-surface-container px-3 py-1.5 text-[10px] font-medium text-on-surface-variant transition-colors hover:bg-primary-light hover:text-primary"
      onClick={onRemove}
      type="button"
    >
      {label}
      <span aria-hidden="true">×</span>
    </button>
  );
}

function isSortOption(value: string): value is SortOption {
  return (
    value === "featured" ||
    value === "price-asc" ||
    value === "price-desc" ||
    value === "popularity" ||
    value === "rating"
  );
}
