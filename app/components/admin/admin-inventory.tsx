"use client";

import { useEffect, useState } from "react";
import { fetchAccountData } from "../../lib/account-client";
import type { AdminProductList } from "../../lib/admin-client";
import { ADMIN_LOW_STOCK_THRESHOLD } from "../../lib/admin-client";
import type { CatalogProduct } from "../../lib/catalog-client";
import {
  AdminError,
  AdminPageHeader,
  AdminPanel,
  adminPrimaryButton,
  adminSecondaryButton,
} from "./admin-shared";

export function AdminInventory() {
  const [data, setData] = useState<AdminProductList | null>(null);
  const [stockDrafts, setStockDrafts] = useState<Record<string, string>>({});
  const [loadedKey, setLoadedKey] = useState("");
  const [error, setError] = useState("");
  const [errorKey, setErrorKey] = useState("");
  const [saveError, setSaveError] = useState("");
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [requestAttempt, setRequestAttempt] = useState(0);
  const [lowStockOnly, setLowStockOnly] = useState(false);
  const [savingProductId, setSavingProductId] = useState<string | null>(null);
  const requestKey = `${page}:${search}:${lowStockOnly}:${requestAttempt}`;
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
    if (lowStockOnly) params.set("lowStockOnly", "true");

    void fetchAccountData<AdminProductList>(
      `/api/admin/products?${params.toString()}`,
      { signal: controller.signal },
    )
      .then((result) => {
        if (!controller.signal.aborted) {
          setData(result);
          setStockDrafts(
            Object.fromEntries(
              result.items.map((product) => [
                product.id,
                String(product.stock),
              ]),
            ),
          );
        }
      })
      .catch((cause: unknown) => {
        if (!controller.signal.aborted) {
          setErrorKey(requestKey);
          setError(
            cause instanceof Error
              ? cause.message
              : "Inventory could not be loaded.",
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoadedKey(requestKey);
      });

    return () => controller.abort();
  }, [lowStockOnly, page, requestAttempt, requestKey, search]);

  const lowStockCount = products.filter(
    (product) => product.stock <= ADMIN_LOW_STOCK_THRESHOLD,
  ).length;

  async function saveStock(product: CatalogProduct) {
    const stock = Number(stockDrafts[product.id]);
    if (!Number.isInteger(stock) || stock < 0 || stock > 2_000_000_000) {
      setSaveError("Stock must be a whole number from 0 to 2,000,000,000.");
      return;
    }
    if (
      stock === 0 &&
      product.stock > 0 &&
      !window.confirm(
        `Set ${product.name} to zero stock? It will become unavailable for purchase.`,
      )
    ) {
      setStockDrafts((drafts) => ({
        ...drafts,
        [product.id]: String(product.stock),
      }));
      return;
    }

    setSavingProductId(product.id);
    setSaveError("");
    setNotice("");
    try {
      const updatedProduct = await fetchAccountData<CatalogProduct>(
        `/api/admin/products/${encodeURIComponent(product.id)}/inventory`,
        {
          method: "PATCH",
          body: JSON.stringify({ stock }),
        },
      );
      setData((current) =>
        current
          ? {
              ...current,
              items: current.items.map((item) =>
                item.id === updatedProduct.id ? updatedProduct : item,
              ),
            }
          : current,
      );
      setStockDrafts((drafts) => ({
        ...drafts,
        [product.id]: String(updatedProduct.stock),
      }));
      setNotice("Inventory quantity saved to the database.");
      if (
        lowStockOnly &&
        updatedProduct.stock > ADMIN_LOW_STOCK_THRESHOLD
      ) {
        setRequestAttempt((attempt) => attempt + 1);
      }
    } catch (cause) {
      setSaveError(
        cause instanceof Error
          ? cause.message
          : "The stock quantity could not be saved.",
      );
    } finally {
      setSavingProductId(null);
    }
  }

  return (
    <>
      <AdminPageHeader
        description="Review current database stock and update product quantities."
        eyebrow="Catalog operations"
        title="Inventory"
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
      <AdminPanel
        subtitle={`${data?.pagination.total ?? 0} active products · ${lowStockCount} low-stock on this page`}
        title="Stock levels"
      >
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <label className="w-full max-w-md text-xs font-semibold text-on-surface-variant">
            Search inventory
            <input
              className="mt-1.5 min-h-11 w-full rounded-xl border border-border-subtle bg-white px-3 text-sm text-foreground outline-none focus:border-primary"
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              placeholder="Product or category"
              type="search"
              value={search}
            />
          </label>
          <label className="flex min-h-10 items-center gap-2 text-sm text-on-surface-variant">
            <input
              checked={lowStockOnly}
              className="size-4 accent-primary"
              onChange={(event) => {
                setLowStockOnly(event.target.checked);
                setPage(1);
              }}
              type="checkbox"
            />
            Show low stock only
          </label>
        </div>
        {!isLoaded ? (
          <p aria-busy="true" className="py-8 text-center text-sm text-text-muted">
            Loading inventory...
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
            {lowStockOnly
              ? "No products are at or below the low-stock threshold."
              : search.trim()
                ? "No inventory items match this search."
                : "No active products are available."}
          </p>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead>
                  <tr className="border-b border-border-subtle text-[10px] uppercase tracking-wider text-text-muted">
                    <th className="pb-3 pr-4 font-semibold">Product</th>
                    <th className="pb-3 pr-4 font-semibold">Category</th>
                    <th className="pb-3 pr-4 font-semibold">Availability</th>
                    <th className="pb-3 pr-4 font-semibold">Quantity</th>
                    <th className="pb-3 text-right font-semibold">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle">
                  {products.map((product) => {
                    const lowStock =
                      product.stock <= ADMIN_LOW_STOCK_THRESHOLD;
                    return (
                      <tr
                        className={lowStock ? "bg-primary-light/30" : ""}
                        key={product.id}
                      >
                        <td className="py-3 pr-4">
                          <p className="font-semibold text-foreground">
                            {product.name}
                          </p>
                          <p className="mt-0.5 text-xs text-text-muted">
                            {product.brand}
                          </p>
                        </td>
                        <td className="py-3 pr-4 text-text-muted">
                          {product.category.name}
                        </td>
                        <td className="py-3 pr-4">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                              product.stock === 0
                                ? "bg-feedback-danger/10 text-feedback-danger"
                                : lowStock
                                  ? "bg-primary-light text-primary"
                                  : "bg-feedback-success/10 text-feedback-success"
                            }`}
                          >
                            {product.stock === 0
                              ? "Out of stock"
                              : lowStock
                                ? "Low stock"
                                : "In stock"}
                          </span>
                        </td>
                        <td className="py-3 pr-4">
                          <label
                            className="sr-only"
                            htmlFor={`stock-${product.id}`}
                          >
                            Stock quantity for {product.name}
                          </label>
                          <input
                            className="min-h-10 w-24 rounded-lg border border-border-subtle bg-white px-3 text-sm tabular-nums text-foreground outline-none focus:border-primary"
                            id={`stock-${product.id}`}
                            min="0"
                            max="2000000000"
                            onChange={(event) =>
                              setStockDrafts((drafts) => ({
                                ...drafts,
                                [product.id]: event.target.value,
                              }))
                            }
                            step="1"
                            type="number"
                            value={
                              stockDrafts[product.id] ?? String(product.stock)
                            }
                          />
                        </td>
                        <td className="py-3 text-right">
                          <button
                            className={adminPrimaryButton}
                            disabled={savingProductId === product.id}
                            onClick={() => void saveStock(product)}
                            type="button"
                          >
                            {savingProductId === product.id
                              ? "Saving..."
                              : "Save stock"}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {data && data.pagination.totalPages > 1 && (
              <nav
                aria-label="Inventory pages"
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
