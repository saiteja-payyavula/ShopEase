"use client";

import Image from "next/image";
import { useEffect, useState, type FormEvent } from "react";
import { fetchAccountData } from "../../lib/account-client";
import type {
  AdminCategoryList,
  AdminProductList,
} from "../../lib/admin-client";
import { ADMIN_LOW_STOCK_THRESHOLD } from "../../lib/admin-client";
import type { CatalogProduct } from "../../lib/catalog-client";
import { formatPrice } from "../../lib/format-price";
import {
  AdminError,
  AdminPageHeader,
  AdminPanel,
  adminPrimaryButton,
  adminSecondaryButton,
} from "./admin-shared";

type ProductForm = {
  slug: string;
  name: string;
  brand: string;
  image: string;
  imageAlt: string;
  price: string;
  originalPrice: string;
  categorySlug: string;
  stock: string;
  badge: string;
};

const emptyForm: ProductForm = {
  slug: "",
  name: "",
  brand: "",
  image: "",
  imageAlt: "",
  price: "",
  originalPrice: "",
  categorySlug: "",
  stock: "0",
  badge: "",
};

function createSlug(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function toProductForm(product: CatalogProduct): ProductForm {
  const image =
    product.images.find((item) => item.isPrimary) ?? product.images[0];
  return {
    slug: product.slug,
    name: product.name,
    brand: product.brand,
    image: image?.url ?? "",
    imageAlt: image?.altText ?? product.name,
    price: String(product.price),
    originalPrice:
      product.originalPrice === null ? "" : String(product.originalPrice),
    categorySlug: product.category.slug,
    stock: String(product.stock),
    badge: product.badge ?? "",
  };
}

function getCategoryOptions(categories: AdminCategoryList) {
  return categories.flatMap((category) => [
    { value: category.slug, label: category.name },
    ...category.children.map((child) => ({
      value: child.slug,
      label: `${category.name} / ${child.name}`,
    })),
  ]);
}

function AdminProductForm({
  editingProduct,
  categories,
  isSaving,
  onCancel,
  onSave,
}: {
  editingProduct: CatalogProduct | null;
  categories: AdminCategoryList;
  isSaving: boolean;
  onCancel: () => void;
  onSave: (form: ProductForm) => void;
}) {
  const [form, setForm] = useState<ProductForm>(
    editingProduct ? toProductForm(editingProduct) : emptyForm,
  );
  const [error, setError] = useState("");
  const categoryOptions = getCategoryOptions(categories);
  const currentCategory = editingProduct
    ? {
        value: editingProduct.category.slug,
        label: editingProduct.category.name,
      }
    : null;
  const hasCurrentCategory =
    currentCategory &&
    categoryOptions.some((option) => option.value === currentCategory.value);
  const options =
    currentCategory && !hasCurrentCategory
      ? [...categoryOptions, currentCategory]
      : categoryOptions;

  function updateField(field: keyof ProductForm, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function submitForm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const price = Number(form.price);
    const originalPrice = form.originalPrice
      ? Number(form.originalPrice)
      : undefined;
    const stock = Number(form.stock);
    let imageUrl: URL;
    try {
      imageUrl = new URL(form.image);
    } catch {
      setError("Enter a valid product image URL.");
      return;
    }

    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(form.slug.trim())) {
      setError("Use lowercase letters, numbers, and hyphens for the product slug.");
      return;
    }
    if (
      form.name.trim().length < 2 ||
      form.brand.trim().length < 2 ||
      !form.categorySlug
    ) {
      setError("Enter a product name and brand, and select a category.");
      return;
    }
    if (!form.imageAlt.trim()) {
      setError("Add descriptive alternative text for the product image.");
      return;
    }
    if (
      (imageUrl.protocol !== "https:" && imageUrl.protocol !== "http:") ||
      imageUrl.href.length > 2048
    ) {
      setError("Product images must use an http or https URL.");
      return;
    }
    if (!Number.isFinite(price) || price <= 0 || price > 99_999_999.99) {
      setError("Enter a valid price greater than ₹0.");
      return;
    }
    if (
      originalPrice !== undefined &&
      (!Number.isFinite(originalPrice) ||
        originalPrice < price ||
        originalPrice > 99_999_999.99)
    ) {
      setError("The original price must be greater than or equal to the current price.");
      return;
    }
    if (!Number.isInteger(stock) || stock < 0 || stock > 2_000_000_000) {
      setError("Stock must be a whole number from 0 to 2,000,000,000.");
      return;
    }

    setError("");
    onSave({ ...form, slug: form.slug.trim() });
  }

  return (
    <AdminPanel title={editingProduct ? "Edit product" : "Add a product"}>
      <form className="grid gap-4 md:grid-cols-2" onSubmit={submitForm}>
        <label className="text-xs font-semibold text-on-surface-variant">
          Product name
          <input
            className="mt-1.5 min-h-11 w-full rounded-xl border border-border-subtle bg-white px-3 text-sm text-foreground outline-none focus:border-primary"
            onChange={(event) => {
              const name = event.target.value;
              setForm((current) => ({
                ...current,
                name,
                ...(editingProduct ? {} : { slug: createSlug(name) }),
              }));
            }}
            required
            value={form.name}
          />
        </label>
        <label className="text-xs font-semibold text-on-surface-variant">
          Product URL slug
          <input
            className="mt-1.5 min-h-11 w-full rounded-xl border border-border-subtle bg-white px-3 text-sm text-foreground outline-none focus:border-primary"
            onChange={(event) => updateField("slug", event.target.value)}
            required
            value={form.slug}
          />
        </label>
        <label className="text-xs font-semibold text-on-surface-variant">
          Brand
          <input
            className="mt-1.5 min-h-11 w-full rounded-xl border border-border-subtle bg-white px-3 text-sm text-foreground outline-none focus:border-primary"
            onChange={(event) => updateField("brand", event.target.value)}
            required
            value={form.brand}
          />
        </label>
        <label className="text-xs font-semibold text-on-surface-variant">
          Category
          <select
            className="mt-1.5 min-h-11 w-full rounded-xl border border-border-subtle bg-white px-3 text-sm text-foreground outline-none focus:border-primary"
            onChange={(event) => updateField("categorySlug", event.target.value)}
            required
            value={form.categorySlug}
          >
            <option value="">Select a category</option>
            {options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
        <label className="text-xs font-semibold text-on-surface-variant">
          Image URL
          <input
            className="mt-1.5 min-h-11 w-full rounded-xl border border-border-subtle bg-white px-3 text-sm text-foreground outline-none focus:border-primary"
            onChange={(event) => updateField("image", event.target.value)}
            placeholder="https://example.com/product.jpg"
            required
            type="url"
            value={form.image}
          />
        </label>
        <label className="text-xs font-semibold text-on-surface-variant">
          Image alt text
          <input
            className="mt-1.5 min-h-11 w-full rounded-xl border border-border-subtle bg-white px-3 text-sm text-foreground outline-none focus:border-primary"
            onChange={(event) => updateField("imageAlt", event.target.value)}
            required
            value={form.imageAlt}
          />
        </label>
        <label className="text-xs font-semibold text-on-surface-variant">
          Price (INR)
          <input
            className="mt-1.5 min-h-11 w-full rounded-xl border border-border-subtle bg-white px-3 text-sm text-foreground outline-none focus:border-primary"
            min="0.01"
            onChange={(event) => updateField("price", event.target.value)}
            required
            step="0.01"
            type="number"
            value={form.price}
          />
        </label>
        <label className="text-xs font-semibold text-on-surface-variant">
          Original price (INR, optional)
          <input
            className="mt-1.5 min-h-11 w-full rounded-xl border border-border-subtle bg-white px-3 text-sm text-foreground outline-none focus:border-primary"
            min="0.01"
            onChange={(event) =>
              updateField("originalPrice", event.target.value)
            }
            step="0.01"
            type="number"
            value={form.originalPrice}
          />
        </label>
        <label className="text-xs font-semibold text-on-surface-variant">
          Stock quantity
          <input
            className="mt-1.5 min-h-11 w-full rounded-xl border border-border-subtle bg-white px-3 text-sm text-foreground outline-none focus:border-primary"
            min="0"
            onChange={(event) => updateField("stock", event.target.value)}
            required
            step="1"
            type="number"
            value={form.stock}
          />
        </label>
        <label className="text-xs font-semibold text-on-surface-variant">
          Product label (optional)
          <input
            className="mt-1.5 min-h-11 w-full rounded-xl border border-border-subtle bg-white px-3 text-sm text-foreground outline-none focus:border-primary"
            onChange={(event) => updateField("badge", event.target.value)}
            value={form.badge}
          />
        </label>
        {error && (
          <p
            className="rounded-lg bg-feedback-danger/5 p-3 text-sm text-feedback-danger md:col-span-2"
            role="alert"
          >
            {error}
          </p>
        )}
        {categories.length === 0 && (
          <p
            className="rounded-lg bg-feedback-danger/5 p-3 text-sm text-feedback-danger md:col-span-2"
            role="alert"
          >
            Categories are unavailable. Reload the page before creating a
            product.
          </p>
        )}
        <div className="flex flex-wrap gap-2 md:col-span-2">
          <button
            className={adminPrimaryButton}
            disabled={isSaving || categories.length === 0}
            type="submit"
          >
            {isSaving
              ? "Saving..."
              : editingProduct
                ? "Save changes"
                : "Add product"}
          </button>
          <button
            className={adminSecondaryButton}
            disabled={isSaving}
            onClick={onCancel}
            type="button"
          >
            Cancel
          </button>
        </div>
      </form>
    </AdminPanel>
  );
}

export function AdminProducts() {
  const [data, setData] = useState<AdminProductList | null>(null);
  const [categories, setCategories] = useState<AdminCategoryList>([]);
  const [loadedKey, setLoadedKey] = useState("");
  const [error, setError] = useState("");
  const [errorKey, setErrorKey] = useState("");
  const [saveError, setSaveError] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [requestAttempt, setRequestAttempt] = useState(0);
  const [formVisible, setFormVisible] = useState(false);
  const [editingProduct, setEditingProduct] = useState<CatalogProduct | null>(
    null,
  );
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const requestKey = `${page}:${search}:${requestAttempt}`;
  const isLoaded = loadedKey === requestKey;
  const loadError = errorKey === requestKey ? error : "";
  const products = data?.items ?? [];

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams({
      page: String(page),
      pageSize: "50",
    });
    if (search.trim()) params.set("q", search.trim());

    void Promise.all([
      fetchAccountData<AdminProductList>(
        `/api/admin/products?${params.toString()}`,
        { signal: controller.signal },
      ),
      fetchAccountData<AdminCategoryList>("/api/categories", {
        signal: controller.signal,
      }),
    ])
      .then(([productList, categoryList]) => {
        if (!controller.signal.aborted) {
          setData(productList);
          setCategories(categoryList);
        }
      })
      .catch((cause: unknown) => {
        if (!controller.signal.aborted) {
          setErrorKey(requestKey);
          setError(
            cause instanceof Error
              ? cause.message
              : "Products could not be loaded.",
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoadedKey(requestKey);
      });

    return () => controller.abort();
  }, [page, requestAttempt, requestKey, search]);

  async function saveProduct(form: ProductForm) {
    setIsSaving(true);
    setSaveError("");
    setNotice("");
    const currentProduct = editingProduct;
    const commonFields = {
      slug: form.slug,
      name: form.name.trim(),
      brand: form.brand.trim(),
      price: Number(form.price),
      stock: Number(form.stock),
      imageUrl: form.image.trim(),
      imageAlt: form.imageAlt.trim(),
    };
    const categoryChanged =
      currentProduct?.category.slug !== form.categorySlug;
    const fields = {
      ...commonFields,
      ...(categoryChanged || !currentProduct
        ? { categorySlug: form.categorySlug }
        : {}),
      ...(currentProduct
        ? {
            originalPrice: form.originalPrice
              ? Number(form.originalPrice)
              : null,
          }
        : form.originalPrice
          ? { originalPrice: Number(form.originalPrice) }
          : {}),
      ...(form.badge.trim()
        ? { badge: form.badge.trim() }
        : currentProduct
          ? { badge: null }
          : {}),
    };

    try {
      await fetchAccountData<CatalogProduct>(
        currentProduct
          ? `/api/admin/products/${encodeURIComponent(currentProduct.id)}`
          : "/api/admin/products",
        {
          method: currentProduct ? "PATCH" : "POST",
          body: JSON.stringify(fields),
        },
      );
      setNotice(currentProduct ? "Product updated." : "Product created.");
      setFormVisible(false);
      setEditingProduct(null);
      setRequestAttempt((attempt) => attempt + 1);
    } catch (cause) {
      setSaveError(
        cause instanceof Error ? cause.message : "Product could not be saved.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function deleteProduct(product: CatalogProduct) {
    setPendingDeleteId(product.id);
    setSaveError("");
    setNotice("");
    try {
      await fetchAccountData<CatalogProduct>(
        `/api/admin/products/${encodeURIComponent(product.id)}`,
        { method: "DELETE" },
      );
      setData((current) => {
        if (!current) return current;
        const total = Math.max(0, current.pagination.total - 1);
        return {
          ...current,
          items: current.items.filter((item) => item.id !== product.id),
          pagination: {
            ...current.pagination,
            total,
            totalPages: Math.ceil(total / current.pagination.pageSize),
          },
        };
      });
      if (products.length === 1 && page > 1) {
        setPage((current) => current - 1);
      }
      setConfirmDeleteId(null);
      setNotice("Product removed from the active catalog.");
    } catch (cause) {
      setSaveError(
        cause instanceof Error
          ? cause.message
          : "Product could not be removed.",
      );
    } finally {
      setPendingDeleteId(null);
    }
  }

  return (
    <>
      <AdminPageHeader
        action={
          <button
            className={adminPrimaryButton}
            onClick={() => {
              setEditingProduct(null);
              setFormVisible((visible) => !visible);
              setNotice("");
              setSaveError("");
            }}
            type="button"
          >
            {formVisible && !editingProduct ? "Close form" : "Add product"}
          </button>
        }
        description="Manage product details, pricing, categories, images, and catalog visibility."
        eyebrow="Catalog"
        title="Products"
      />

      {saveError && <AdminError>{saveError}</AdminError>}
      {notice && (
        <p
          className="mb-4 rounded-xl bg-feedback-success/10 p-3 text-sm text-feedback-success"
          role="status"
        >
          {notice}
        </p>
      )}
      {formVisible && (
        <div className="mb-5">
          <AdminProductForm
            categories={categories}
            editingProduct={editingProduct}
            isSaving={isSaving}
            key={editingProduct?.id ?? "new-product"}
            onCancel={() => {
              setFormVisible(false);
              setEditingProduct(null);
            }}
            onSave={(form) => void saveProduct(form)}
          />
        </div>
      )}

      <AdminPanel
        subtitle={`${data?.pagination.total ?? 0} active products`}
        title="Product catalog"
      >
        <label className="mb-4 block max-w-md text-xs font-semibold text-on-surface-variant">
          Search products
          <input
            className="mt-1.5 min-h-11 w-full rounded-xl border border-border-subtle bg-white px-3 text-sm text-foreground outline-none focus:border-primary"
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            placeholder="Search name, brand, category..."
            type="search"
            value={search}
          />
        </label>

        {!isLoaded ? (
          <p aria-busy="true" className="py-8 text-center text-sm text-text-muted">
            Loading products...
          </p>
        ) : loadError ? (
          <div className="space-y-3">
            <AdminError>{loadError}</AdminError>
            <button
              className={adminSecondaryButton}
              onClick={() => setRequestAttempt((attempt) => attempt + 1)}
              type="button"
            >
              Try again
            </button>
          </div>
        ) : products.length === 0 ? (
          <p className="rounded-xl bg-surface-container-low p-5 text-sm text-text-muted">
            {search.trim()
              ? "No products match this search."
              : "No active products are available."}
          </p>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead>
                  <tr className="border-b border-border-subtle text-[10px] uppercase tracking-wider text-text-muted">
                    <th className="pb-3 pr-4 font-semibold">Product</th>
                    <th className="pb-3 pr-4 font-semibold">Category</th>
                    <th className="pb-3 pr-4 font-semibold">Price</th>
                    <th className="pb-3 pr-4 font-semibold">Stock</th>
                    <th className="pb-3 text-right font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle">
                  {products.map((product) => {
                    const image =
                      product.images.find((item) => item.isPrimary) ??
                      product.images[0];
                    return (
                      <tr key={product.id}>
                        <td className="py-3 pr-4">
                          <div className="flex min-w-0 items-center gap-3">
                            <div className="relative grid size-12 shrink-0 place-items-center overflow-hidden rounded-xl bg-surface-container-low">
                              {image ? (
                                <Image
                                  alt={image.altText}
                                  className="object-contain p-1"
                                  fill
                                  sizes="48px"
                                  src={image.url}
                                  unoptimized
                                />
                              ) : (
                                <span
                                  aria-hidden="true"
                                  className="text-xs font-bold text-text-muted"
                                >
                                  SE
                                </span>
                              )}
                            </div>
                            <div className="min-w-0">
                              <p className="line-clamp-2 font-semibold text-foreground">
                                {product.name}
                              </p>
                              <p className="mt-0.5 text-xs text-text-muted">
                                {product.brand}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 pr-4">
                          <p className="font-medium text-foreground">
                            {product.category.name}
                          </p>
                          <p className="mt-0.5 text-xs text-text-muted">
                            {product.category.parent?.name ?? "Department"}
                          </p>
                        </td>
                        <td className="py-3 pr-4 font-semibold tabular-nums text-foreground">
                          {formatPrice(product.price)}
                        </td>
                        <td className="py-3 pr-4">
                          <span
                            className={`font-semibold tabular-nums ${
                              product.stock <= ADMIN_LOW_STOCK_THRESHOLD
                                ? "text-amber-800"
                                : "text-foreground"
                            }`}
                          >
                            {product.stock}
                          </span>
                          <span className="ml-1 text-[10px] text-text-muted">
                            units
                          </span>
                        </td>
                        <td className="py-3 text-right">
                          {confirmDeleteId === product.id ? (
                            <div className="flex flex-wrap justify-end gap-1">
                              <span className="self-center text-xs text-text-muted">
                                Archive this product?
                              </span>
                              <button
                                className="rounded-lg bg-feedback-danger px-2.5 py-1.5 text-xs font-semibold text-white disabled:opacity-50"
                                disabled={pendingDeleteId === product.id}
                                onClick={() => void deleteProduct(product)}
                                type="button"
                              >
                                {pendingDeleteId === product.id
                                  ? "Archiving..."
                                  : "Confirm"}
                              </button>
                              <button
                                className="rounded-lg border border-border-subtle px-2.5 py-1.5 text-xs font-semibold disabled:opacity-50"
                                disabled={pendingDeleteId === product.id}
                                onClick={() => setConfirmDeleteId(null)}
                                type="button"
                              >
                                Keep
                              </button>
                            </div>
                          ) : (
                            <div className="flex justify-end gap-2">
                              <button
                                className="rounded-lg border border-border-subtle px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-surface-container-low"
                                onClick={() => {
                                  setEditingProduct(product);
                                  setFormVisible(true);
                                  setNotice("");
                                  setSaveError("");
                                }}
                                type="button"
                              >
                                Edit
                              </button>
                              <button
                                className="rounded-lg px-3 py-1.5 text-xs font-semibold text-feedback-danger hover:bg-feedback-danger/5"
                                onClick={() => setConfirmDeleteId(product.id)}
                                type="button"
                              >
                                Delete
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {data && data.pagination.totalPages > 1 && (
              <nav
                aria-label="Product pages"
                className="mt-5 flex items-center justify-between gap-3"
              >
                <button
                  className={adminSecondaryButton}
                  disabled={page <= 1}
                  onClick={() => setPage((current) => current - 1)}
                  type="button"
                >
                  Previous
                </button>
                <p aria-live="polite" className="text-sm text-text-muted">
                  Page {data.pagination.page} of {data.pagination.totalPages}
                </p>
                <button
                  className={adminSecondaryButton}
                  disabled={page >= data.pagination.totalPages}
                  onClick={() => setPage((current) => current + 1)}
                  type="button"
                >
                  Next
                </button>
              </nav>
            )}
          </>
        )}
      </AdminPanel>
    </>
  );
}
