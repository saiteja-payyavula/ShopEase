"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { fetchAccountData } from "../../lib/account-client";
import type { AdminOverview as AdminOverviewData } from "../../lib/admin-client";
import { formatPrice } from "../../lib/format-price";
import { ORDER_STATUS_LABELS } from "../../lib/orders-client";
import {
  AdminError,
  AdminMetricCard,
  AdminPageHeader,
  AdminPanel,
  adminSecondaryButton,
  formatAdminDate,
} from "./admin-shared";

function orderStatusStyle(status: string) {
  if (status === "CANCELLED") return "bg-feedback-danger/10 text-feedback-danger";
  if (status === "DELIVERED") return "bg-feedback-success/10 text-feedback-success";
  return "bg-primary-fixed text-primary";
}

function formatSalesDate(dateKey: string, includeYear = false) {
  const [year, month, day] = dateKey.split("-").map(Number);
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    ...(includeYear ? { year: "numeric" as const } : {}),
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, day)));
}

export function AdminOverview() {
  const [data, setData] = useState<AdminOverviewData | null>(null);
  const [error, setError] = useState("");
  const [errorAttempt, setErrorAttempt] = useState(-1);
  const [loadedAttempt, setLoadedAttempt] = useState(-1);
  const [requestAttempt, setRequestAttempt] = useState(0);
  const isLoaded = loadedAttempt === requestAttempt;
  const requestError = errorAttempt === requestAttempt ? error : "";

  useEffect(() => {
    const controller = new AbortController();
    void fetchAccountData<AdminOverviewData>("/api/admin/overview", {
      signal: controller.signal,
    })
      .then((result) => {
        if (!controller.signal.aborted) setData(result);
      })
      .catch((cause: unknown) => {
        if (!controller.signal.aborted) {
          setErrorAttempt(requestAttempt);
          setError(
            cause instanceof Error
              ? cause.message
              : "Dashboard data could not be loaded.",
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoadedAttempt(requestAttempt);
      });

    return () => controller.abort();
  }, [requestAttempt]);

  if (!isLoaded) {
    return (
      <>
        <AdminPageHeader
          description="A live snapshot of store operations."
          eyebrow="Store operations"
          title="Admin Overview"
        />
        <p aria-busy="true" className="text-sm text-text-muted">
          Loading dashboard data...
        </p>
      </>
    );
  }

  if (requestError || !data) {
    return (
      <>
        <AdminPageHeader
          description="A live snapshot of store operations."
          eyebrow="Store operations"
          title="Admin Overview"
        />
        <AdminError>{requestError || "Dashboard data is unavailable."}</AdminError>
        <button
          className={`${adminSecondaryButton} mt-4`}
          onClick={() => setRequestAttempt((attempt) => attempt + 1)}
          type="button"
        >
          Try again
        </button>
      </>
    );
  }

  const highestDailySales = Math.max(...data.sales.map((day) => day.revenue), 1);

  return (
    <>
      <AdminPageHeader
        description="A live snapshot of store operations from the ShopEase database."
        eyebrow="Store operations"
        title="Admin Overview"
      />

      <section
        aria-label="Store metrics"
        className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"
      >
        <AdminMetricCard
          detail="Excludes cancelled orders"
          label="Total revenue"
          tone="primary"
          value={formatPrice(data.metrics.revenue)}
        />
        <AdminMetricCard
          detail="All database orders"
          label="Total orders"
          tone="primary"
          value={data.metrics.orders.toLocaleString("en-IN")}
        />
        <AdminMetricCard
          detail="Registered customer accounts"
          label="Total customers"
          tone="primary"
          value={data.metrics.customers.toLocaleString("en-IN")}
        />
        <AdminMetricCard
          detail={`${data.metrics.lowStockProducts} at or below 5 units`}
          label="Active products"
          tone="primary"
          value={data.metrics.products.toLocaleString("en-IN")}
        />
      </section>

      <div className="mt-5 grid items-start gap-5 xl:grid-cols-[minmax(0,1.5fr)_minmax(320px,0.9fr)]">
        <AdminPanel
          subtitle="Daily revenue for the last seven days, excluding cancelled orders"
          title="Sales overview"
        >
          <div
            aria-label="Sales overview for the last seven days"
            className="grid h-56 grid-cols-7 items-end gap-2 border-b border-border-subtle pb-2 sm:gap-4"
            role="img"
          >
            {data.sales.map((day) => (
              <div
                className="flex h-full flex-col items-center justify-end gap-2"
                key={day.date}
              >
                <span className="max-w-full truncate text-center text-[9px] tabular-nums text-text-muted sm:text-[10px]">
                  {day.revenue > 0 ? formatPrice(day.revenue) : ""}
                </span>
                <div
                  className="w-full max-w-12 rounded-t-lg bg-primary-container/90 transition-[height]"
                  style={{
                    height: `${Math.max(6, (day.revenue / highestDailySales) * 145)}px`,
                  }}
                  title={`${formatSalesDate(day.date, true)}: ${formatPrice(day.revenue)}`}
                />
                <span className="text-[9px] text-text-muted sm:text-[10px]">
                  {formatSalesDate(day.date)}
                </span>
              </div>
            ))}
          </div>
        </AdminPanel>

        <AdminPanel
          subtitle="Jump into common store operations"
          title="Quick actions"
        >
          <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-1">
            {[
              {
                href: "/admin/products",
                title: "Manage products",
                detail: "Edit catalog and pricing",
              },
              {
                href: "/admin/orders",
                title: "Review orders",
                detail: "Search and update order status",
              },
              {
                href: "/admin/inventory",
                title: "Check inventory",
                detail: `${data.metrics.lowStockProducts} products at low stock`,
              },
              {
                href: "/admin/customers",
                title: "View customers",
                detail: "Browse registered customer accounts",
              },
            ].map((item) => (
              <Link
                className="flex items-center justify-between gap-3 rounded-xl border border-border-subtle p-3 transition hover:border-primary/30 hover:bg-surface-container-low"
                href={item.href}
                key={item.href}
              >
                <span>
                  <span className="block text-sm font-semibold text-foreground">
                    {item.title}
                  </span>
                  <span className="mt-0.5 block text-xs text-text-muted">
                    {item.detail}
                  </span>
                </span>
                <span aria-hidden="true" className="text-primary">
                  →
                </span>
              </Link>
            ))}
          </div>
        </AdminPanel>
      </div>

      <AdminPanel
        className="mt-5"
        subtitle="Most recently placed database orders"
        title="Recent orders"
      >
        {data.recentOrders.length === 0 ? (
          <p className="rounded-xl bg-surface-container-low p-4 text-sm text-text-muted">
            No orders have been placed yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-border-subtle text-[10px] uppercase tracking-wider text-text-muted">
                  <th className="pb-3 pr-4 font-semibold">Order</th>
                  <th className="pb-3 pr-4 font-semibold">Customer</th>
                  <th className="pb-3 pr-4 font-semibold">Date</th>
                  <th className="pb-3 pr-4 font-semibold">Status</th>
                  <th className="pb-3 text-right font-semibold">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {data.recentOrders.map((order) => (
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
                      <span className="block font-medium text-foreground">
                        {order.customerName}
                      </span>
                      <span className="text-xs text-text-muted">
                        {order.customerEmail}
                      </span>
                    </td>
                    <td className="py-3 pr-4 text-text-muted">
                      {formatAdminDate(order.placedAt)}
                    </td>
                    <td className="py-3 pr-4">
                      <span
                        className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${orderStatusStyle(order.status)}`}
                      >
                        {ORDER_STATUS_LABELS[order.status]}
                      </span>
                    </td>
                    <td className="py-3 text-right font-semibold tabular-nums text-foreground">
                      {formatPrice(order.total)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </AdminPanel>
    </>
  );
}
