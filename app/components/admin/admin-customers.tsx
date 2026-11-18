"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { fetchAccountData } from "../../lib/account-client";
import type {
  AdminCustomer,
  AdminCustomerDetail,
  AdminCustomerList,
} from "../../lib/admin-client";
import { formatPrice } from "../../lib/format-price";
import {
  AdminError,
  AdminPageHeader,
  AdminPanel,
  adminSecondaryButton,
  formatAdminDate,
} from "./admin-shared";

const CUSTOMER_ORDER_PAGE_SIZE = 10;

export function AdminCustomers() {
  const [data, setData] = useState<AdminCustomerList | null>(null);
  const [loadedKey, setLoadedKey] = useState("");
  const [loadError, setLoadError] = useState("");
  const [loadErrorKey, setLoadErrorKey] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [requestAttempt, setRequestAttempt] = useState(0);
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(
    null,
  );
  const [customerDetail, setCustomerDetail] =
    useState<AdminCustomerDetail | null>(null);
  const [detailPage, setDetailPage] = useState(1);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState("");
  const detailRequestId = useRef(0);
  const requestKey = `${page}:${search}:${requestAttempt}`;
  const isLoaded = loadedKey === requestKey;
  const error = loadErrorKey === requestKey ? loadError : "";
  const customers = data?.items ?? [];

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams({
      page: String(page),
      pageSize: "20",
    });
    if (search.trim()) params.set("q", search.trim());

    void fetchAccountData<AdminCustomerList>(
      `/api/admin/customers?${params.toString()}`,
      { signal: controller.signal },
    )
      .then((result) => {
        if (!controller.signal.aborted) setData(result);
      })
      .catch((cause: unknown) => {
        if (!controller.signal.aborted) {
          setLoadErrorKey(requestKey);
          setLoadError(
            cause instanceof Error
              ? cause.message
              : "Customer records could not be loaded.",
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoadedKey(requestKey);
      });

    return () => controller.abort();
  }, [page, requestAttempt, requestKey, search]);

  async function loadCustomerDetail(customerId: string, nextPage: number) {
    const requestId = ++detailRequestId.current;
    setSelectedCustomerId(customerId);
    setDetailLoading(true);
    setDetailError("");
    if (nextPage === 1) setCustomerDetail(null);

    try {
      const result = await fetchAccountData<AdminCustomerDetail>(
        `/api/admin/customers/${encodeURIComponent(customerId)}?page=${nextPage}&pageSize=${CUSTOMER_ORDER_PAGE_SIZE}`,
      );
      if (requestId === detailRequestId.current) {
        setDetailPage(nextPage);
        setCustomerDetail((current) =>
          nextPage === 1 || !current
            ? result
            : {
                ...result,
                items: [...current.items, ...result.items],
              },
        );
      }
    } catch (cause) {
      if (requestId === detailRequestId.current) {
        setDetailError(
          cause instanceof Error
            ? cause.message
            : "Customer details could not be loaded.",
        );
      }
    } finally {
      if (requestId === detailRequestId.current) {
        setDetailLoading(false);
      }
    }
  }

  function toggleCustomer(customer: AdminCustomer) {
    if (selectedCustomerId === customer.id) {
      detailRequestId.current += 1;
      setSelectedCustomerId(null);
      setCustomerDetail(null);
      setDetailError("");
      setDetailLoading(false);
      return;
    }
    void loadCustomerDetail(customer.id, 1);
  }

  return (
    <>
      <AdminPageHeader
        description="Browse registered customer accounts and their database order history."
        eyebrow="Relationships"
        title="Customers"
      />
      <AdminPanel
        subtitle={`${data?.pagination.total ?? 0} registered customer accounts`}
        title="Customer directory"
      >
        <label className="mb-4 block max-w-md text-xs font-semibold text-on-surface-variant">
          Search customers
          <input
            className="mt-1.5 min-h-11 w-full rounded-xl border border-border-subtle bg-white px-3 text-sm text-foreground outline-none focus:border-primary"
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
              detailRequestId.current += 1;
              setSelectedCustomerId(null);
              setCustomerDetail(null);
            }}
            placeholder="Name, email, or phone"
            type="search"
            value={search}
          />
        </label>
        {!isLoaded ? (
          <p aria-busy="true" className="py-8 text-center text-sm text-text-muted">
            Loading customers...
          </p>
        ) : error ? (
          <div className="space-y-3">
            <AdminError>{error}</AdminError>
            <button
              className={adminSecondaryButton}
              onClick={() => setRequestAttempt((attempt) => attempt + 1)}
              type="button"
            >
              Try again
            </button>
          </div>
        ) : customers.length === 0 ? (
          <p className="rounded-xl bg-surface-container-low p-5 text-sm text-text-muted">
            {data?.pagination.total === 0 && !search.trim()
              ? "No registered customer accounts were found."
              : "No customers match this search."}
          </p>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[780px] text-left text-sm">
                <thead>
                  <tr className="border-b border-border-subtle text-[10px] uppercase tracking-wider text-text-muted">
                    <th className="pb-3 pr-4 font-semibold">Customer</th>
                    <th className="pb-3 pr-4 font-semibold">Orders</th>
                    <th className="pb-3 pr-4 text-right font-semibold">
                      Lifetime spend
                    </th>
                    <th className="pb-3 pr-4 font-semibold">Latest order</th>
                    <th className="pb-3 text-right font-semibold">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle">
                  {customers.map((customer) => {
                    const isSelected =
                      selectedCustomerId === customer.id;
                    return (
                      <tr key={customer.id}>
                        <td className="py-3 pr-4">
                          <p className="font-semibold text-foreground">
                            {customer.name}
                          </p>
                          <p className="mt-0.5 text-xs text-text-muted">
                            {customer.email}
                          </p>
                        </td>
                        <td className="py-3 pr-4 tabular-nums text-foreground">
                          {customer.orders}
                        </td>
                        <td className="py-3 pr-4 text-right font-semibold tabular-nums text-foreground">
                          {formatPrice(customer.spend)}
                        </td>
                        <td className="py-3 pr-4 text-text-muted">
                          {formatAdminDate(customer.latestOrderAt)}
                        </td>
                        <td className="py-3 text-right">
                          <button
                            aria-expanded={isSelected}
                            className="inline-flex min-h-9 items-center rounded-lg border border-border-subtle px-3 text-xs font-semibold text-foreground hover:bg-surface-container-low"
                            onClick={() => toggleCustomer(customer)}
                            type="button"
                          >
                            {isSelected ? "Hide details" : "View details"}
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
                aria-label="Customer pages"
                className="mt-5 flex items-center justify-between gap-3"
              >
                <button
                  className={adminSecondaryButton}
                  disabled={page <= 1}
                  onClick={() => {
                    setPage((current) => current - 1);
                    setSelectedCustomerId(null);
                    setCustomerDetail(null);
                  }}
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
                  onClick={() => {
                    setPage((current) => current + 1);
                    setSelectedCustomerId(null);
                    setCustomerDetail(null);
                  }}
                  type="button"
                >
                  Next
                </button>
              </nav>
            )}
          </>
        )}
      </AdminPanel>

      {selectedCustomerId && (
        <AdminPanel
          className="mt-5"
          subtitle="Contact information and saved database order history"
          title={customerDetail?.customer.name ?? "Customer details"}
        >
          {detailLoading && (
            <p aria-busy="true" className="text-sm text-text-muted">
              Loading customer details...
            </p>
          )}
          {detailError && (
            <div className="mb-4 space-y-3">
              <AdminError>{detailError}</AdminError>
              <button
                className={adminSecondaryButton}
                disabled={detailLoading}
                onClick={() =>
                  void loadCustomerDetail(
                    selectedCustomerId,
                    customerDetail ? detailPage + 1 : 1,
                  )
                }
                type="button"
              >
                Try again
              </button>
            </div>
          )}
          {customerDetail && (
            <>
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-text-muted">
                    Email
                  </p>
                  <p className="mt-1 break-all text-sm font-medium text-foreground">
                    {customerDetail.customer.email}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-text-muted">
                    Phone
                  </p>
                  <p className="mt-1 text-sm font-medium text-foreground">
                    {customerDetail.customer.phone || "Not provided"}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-text-muted">
                    Account created
                  </p>
                  <p className="mt-1 text-sm font-medium text-foreground">
                    {formatAdminDate(customerDetail.customer.createdAt)}
                  </p>
                </div>
              </div>
              <div className="mt-5 border-t border-border-subtle pt-4">
                <h3 className="text-sm font-semibold text-foreground">
                  Order history
                </h3>
                {customerDetail.items.length === 0 ? (
                  <p className="mt-2 text-sm text-text-muted">
                    This customer has not placed an order.
                  </p>
                ) : (
                  <ul className="mt-3 divide-y divide-border-subtle">
                    {customerDetail.items.map((order) => (
                      <li
                        className="flex flex-wrap items-center justify-between gap-3 py-3"
                        key={order.reference}
                      >
                        <div>
                          <Link
                            className="text-sm font-semibold text-primary hover:underline"
                            href={`/admin/orders/${encodeURIComponent(order.reference)}`}
                          >
                            #{order.reference}
                          </Link>
                          <p className="mt-0.5 text-xs text-text-muted">
                            {formatAdminDate(order.placedAt)} ·{" "}
                            {order.items.length} product
                            {order.items.length === 1 ? "" : "s"}
                          </p>
                        </div>
                        <span className="text-sm font-semibold tabular-nums text-foreground">
                          {formatPrice(order.summary.total)}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
                {customerDetail.pagination.page <
                  customerDetail.pagination.totalPages && (
                  <button
                    className={`${adminSecondaryButton} mt-3`}
                    disabled={detailLoading}
                    onClick={() =>
                      void loadCustomerDetail(
                        selectedCustomerId,
                        detailPage + 1,
                      )
                    }
                    type="button"
                  >
                    {detailLoading ? "Loading..." : "Load older orders"}
                  </button>
                )}
              </div>
            </>
          )}
        </AdminPanel>
      )}
    </>
  );
}
