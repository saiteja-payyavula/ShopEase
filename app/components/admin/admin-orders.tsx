"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { fetchAccountData } from "../../lib/account-client";
import type { AdminOrderList } from "../../lib/admin-client";
import { formatPrice } from "../../lib/format-price";
import {
  ORDER_STATUS_LABELS,
  type UserOrder,
  type UserOrderStatus,
} from "../../lib/orders-client";
import {
  AdminError,
  AdminPageHeader,
  AdminPanel,
  adminSecondaryButton,
  formatAdminDate,
} from "./admin-shared";

const ALL_STATUS_FILTER = "ALL";
const allOrderStatuses: UserOrderStatus[] = [
  "ORDER_PLACED",
  "CONFIRMED",
  "PROCESSING",
  "SHIPPED",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
  "CANCELLED",
];
const allowedTransitions: Record<UserOrderStatus, UserOrderStatus[]> = {
  ORDER_PLACED: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["PROCESSING", "CANCELLED"],
  PROCESSING: ["SHIPPED"],
  SHIPPED: ["OUT_FOR_DELIVERY"],
  OUT_FOR_DELIVERY: ["DELIVERED"],
  DELIVERED: [],
  CANCELLED: [],
};

function getStatusClass(status: UserOrderStatus) {
  if (status === "CANCELLED") {
    return "bg-feedback-danger/10 text-feedback-danger";
  }
  if (status === "DELIVERED") {
    return "bg-feedback-success/10 text-feedback-success";
  }
  return "bg-primary-fixed text-primary";
}

export function AdminOrders() {
  const [data, setData] = useState<AdminOrderList | null>(null);
  const [loadedKey, setLoadedKey] = useState("");
  const [loadError, setLoadError] = useState("");
  const [loadErrorKey, setLoadErrorKey] = useState("");
  const [actionError, setActionError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState(ALL_STATUS_FILTER);
  const [page, setPage] = useState(1);
  const [requestAttempt, setRequestAttempt] = useState(0);
  const [savingReference, setSavingReference] = useState<string | null>(null);
  const requestKey = `${page}:${search}:${statusFilter}:${requestAttempt}`;
  const isLoaded = loadedKey === requestKey;
  const error = loadErrorKey === requestKey ? loadError : "";
  const orders = data?.items ?? [];

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams({
      page: String(page),
      pageSize: "20",
    });
    if (search.trim()) params.set("q", search.trim());
    if (statusFilter !== ALL_STATUS_FILTER) {
      params.set("status", statusFilter);
    }

    void fetchAccountData<AdminOrderList>(
      `/api/admin/orders?${params.toString()}`,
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
              : "Orders could not be loaded.",
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoadedKey(requestKey);
      });

    return () => controller.abort();
  }, [page, requestAttempt, requestKey, search, statusFilter]);

  async function changeStatus(order: UserOrder, status: UserOrderStatus) {
    if (
      status === "CANCELLED" &&
      !window.confirm(
        `Cancel order #${order.reference}? This will restore its reserved stock.`,
      )
    ) {
      return;
    }

    setSavingReference(order.reference);
    setActionError("");
    try {
      const updatedOrder = await fetchAccountData<UserOrder>(
        `/api/admin/orders/${encodeURIComponent(order.reference)}`,
        {
          method: "PATCH",
          body: JSON.stringify({ status }),
        },
      );
      if (
        statusFilter !== ALL_STATUS_FILTER &&
        updatedOrder.status !== statusFilter
      ) {
        setRequestAttempt((attempt) => attempt + 1);
      } else {
        setData((current) =>
          current
            ? {
                ...current,
                items: current.items.map((item) =>
                  item.reference === updatedOrder.reference
                    ? updatedOrder
                    : item,
                ),
              }
            : current,
        );
      }
    } catch (cause) {
      setActionError(
        cause instanceof Error
          ? cause.message
          : "Order status could not be updated.",
      );
    } finally {
      setSavingReference(null);
    }
  }

  return (
    <>
      <AdminPageHeader
        description="Search database orders, review fulfilment details, and update order status."
        eyebrow="Fulfilment"
        title="Orders"
      />
      {actionError && <AdminError>{actionError}</AdminError>}
      <AdminPanel
        subtitle={`${data?.pagination.total ?? 0} database orders`}
        title="Order management"
      >
        <div className="mb-4 grid gap-3 sm:grid-cols-[minmax(0,1fr)_220px]">
          <label className="text-xs font-semibold text-on-surface-variant">
            Search orders
            <input
              className="mt-1.5 min-h-11 w-full rounded-xl border border-border-subtle bg-white px-3 text-sm text-foreground outline-none focus:border-primary"
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              placeholder="Order ID, customer, or email"
              type="search"
              value={search}
            />
          </label>
          <label className="text-xs font-semibold text-on-surface-variant">
            Filter by status
            <select
              className="mt-1.5 min-h-11 w-full rounded-xl border border-border-subtle bg-white px-3 text-sm text-foreground outline-none focus:border-primary"
              onChange={(event) => {
                setStatusFilter(event.target.value);
                setPage(1);
              }}
              value={statusFilter}
            >
              <option value={ALL_STATUS_FILTER}>All statuses</option>
              {allOrderStatuses.map((status) => (
                <option key={status} value={status}>
                  {ORDER_STATUS_LABELS[status]}
                </option>
              ))}
            </select>
          </label>
        </div>
        {!isLoaded ? (
          <p aria-busy="true" className="py-8 text-center text-sm text-text-muted">
            Loading orders...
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
        ) : orders.length === 0 ? (
          <p className="rounded-xl bg-surface-container-low p-5 text-sm text-text-muted">
            {data?.pagination.total === 0
              ? "No database orders have been placed yet."
              : "No orders match the current search and filter."}
          </p>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[980px] text-left text-sm">
                <thead>
                  <tr className="border-b border-border-subtle text-[10px] uppercase tracking-wider text-text-muted">
                    <th className="pb-3 pr-4 font-semibold">Order</th>
                    <th className="pb-3 pr-4 font-semibold">Customer</th>
                    <th className="pb-3 pr-4 font-semibold">Date</th>
                    <th className="pb-3 pr-4 font-semibold">Items</th>
                    <th className="pb-3 pr-4 text-right font-semibold">Total</th>
                    <th className="pb-3 pr-4 font-semibold">Status</th>
                    <th className="pb-3 text-right font-semibold">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle">
                  {orders.map((order) => {
                    const itemCount = order.items.reduce(
                      (total, item) => total + item.quantity,
                      0,
                    );
                    const statusOptions = [
                      order.status,
                      ...allowedTransitions[order.status],
                    ];
                    return (
                      <tr key={order.reference}>
                        <td className="py-3 pr-4">
                          <Link
                            className="font-semibold text-primary hover:underline"
                            href={`/admin/orders/${encodeURIComponent(order.reference)}`}
                          >
                            #{order.reference}
                          </Link>
                        </td>
                        <td className="py-3 pr-4">
                          <p className="font-medium text-foreground">
                            {order.customer.name}
                          </p>
                          <p className="mt-0.5 text-xs text-text-muted">
                            {order.customer.email}
                          </p>
                        </td>
                        <td className="py-3 pr-4 text-text-muted">
                          {formatAdminDate(order.placedAt)}
                        </td>
                        <td className="py-3 pr-4 text-text-muted">
                          {itemCount} item{itemCount === 1 ? "" : "s"}
                        </td>
                        <td className="py-3 pr-4 text-right font-semibold tabular-nums text-foreground">
                          {formatPrice(order.summary.total)}
                        </td>
                        <td className="py-3 pr-4">
                          <label
                            className="sr-only"
                            htmlFor={`status-${order.reference}`}
                          >
                            Status for order {order.reference}
                          </label>
                          <select
                            className={`max-w-44 rounded-full border-0 px-3 py-1.5 text-xs font-semibold outline-none focus:ring-2 focus:ring-focus-ring ${getStatusClass(order.status)}`}
                            disabled={savingReference === order.reference}
                            id={`status-${order.reference}`}
                            onChange={(event) => {
                              const nextStatus = statusOptions.find(
                                (option) => option === event.target.value,
                              );
                              if (nextStatus && nextStatus !== order.status) {
                                void changeStatus(order, nextStatus);
                              }
                            }}
                            value={order.status}
                          >
                            {statusOptions.map((status) => (
                              <option key={status} value={status}>
                                {ORDER_STATUS_LABELS[status]}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="py-3 text-right">
                          <Link
                            className="inline-flex min-h-9 items-center rounded-lg border border-border-subtle px-3 text-xs font-semibold text-foreground hover:bg-surface-container-low"
                            href={`/admin/orders/${encodeURIComponent(order.reference)}`}
                          >
                            View details
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {data && data.pagination.totalPages > 1 && (
              <nav
                aria-label="Order pages"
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
