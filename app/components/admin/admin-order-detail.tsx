"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { fetchAccountData } from "../../lib/account-client";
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
import { DatabaseOrderStatusTimeline } from "../orders/order-status-timeline";

const allowedTransitions: Record<UserOrderStatus, UserOrderStatus[]> = {
  ORDER_PLACED: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["PROCESSING", "CANCELLED"],
  PROCESSING: ["SHIPPED"],
  SHIPPED: ["OUT_FOR_DELIVERY"],
  OUT_FOR_DELIVERY: ["DELIVERED"],
  DELIVERED: [],
  CANCELLED: [],
};

function paymentMethodLabel(method: UserOrder["payments"][number]["method"]) {
  if (method === "COD") return "Cash on Delivery";
  return method === "UPI" ? "UPI" : "Debit / Credit Card";
}

export function AdminOrderDetail({ reference }: { reference: string }) {
  const [order, setOrder] = useState<UserOrder | null>(null);
  const [loadedKey, setLoadedKey] = useState("");
  const [loadError, setLoadError] = useState("");
  const [loadErrorKey, setLoadErrorKey] = useState("");
  const [actionError, setActionError] = useState("");
  const [requestAttempt, setRequestAttempt] = useState(0);
  const [isSaving, setIsSaving] = useState(false);
  const requestKey = `${reference}:${requestAttempt}`;
  const isLoaded = loadedKey === requestKey;
  const error = loadErrorKey === requestKey ? loadError : "";

  useEffect(() => {
    const controller = new AbortController();
    void fetchAccountData<UserOrder>(
      `/api/admin/orders/${encodeURIComponent(reference)}`,
      { signal: controller.signal },
    )
      .then((result) => {
        if (!controller.signal.aborted) setOrder(result);
      })
      .catch((cause: unknown) => {
        if (!controller.signal.aborted) {
          setLoadErrorKey(requestKey);
          setLoadError(
            cause instanceof Error
              ? cause.message
              : "Order details could not be loaded.",
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoadedKey(requestKey);
      });

    return () => controller.abort();
  }, [reference, requestAttempt, requestKey]);

  async function changeStatus(status: UserOrderStatus) {
    if (!order) return;
    if (
      status === "CANCELLED" &&
      !window.confirm(
        `Cancel order #${order.reference}? This will restore its reserved stock.`,
      )
    ) {
      return;
    }

    setIsSaving(true);
    setActionError("");
    try {
      const updatedOrder = await fetchAccountData<UserOrder>(
        `/api/admin/orders/${encodeURIComponent(order.reference)}`,
        {
          method: "PATCH",
          body: JSON.stringify({ status }),
        },
      );
      setOrder(updatedOrder);
    } catch (cause) {
      setActionError(
        cause instanceof Error
          ? cause.message
          : "Order status could not be updated.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  if (!isLoaded) {
    return (
      <p aria-busy="true" className="py-12 text-sm text-text-muted">
        Loading order details...
      </p>
    );
  }
  if (error) {
    return (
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
    );
  }
  if (!order) {
    return (
      <AdminPanel title="Order not found">
        <p className="text-sm text-text-muted">
          This order could not be found in the database.
        </p>
        <Link
          className="mt-4 inline-flex text-sm font-semibold text-primary hover:underline"
          href="/admin/orders"
        >
          ← Back to orders
        </Link>
      </AdminPanel>
    );
  }

  const itemCount = order.items.reduce(
    (total, item) => total + item.quantity,
    0,
  );
  const statusOptions = [order.status, ...allowedTransitions[order.status]];
  const payment = order.payments[0];

  return (
    <>
      <Link
        className="mb-5 inline-flex text-sm font-semibold text-primary hover:underline"
        href="/admin/orders"
      >
        ← Back to orders
      </Link>
      <AdminPageHeader
        description={`Placed ${formatAdminDate(order.placedAt)} · ${itemCount} item${itemCount === 1 ? "" : "s"}`}
        eyebrow="Order details"
        title={`#${order.reference}`}
      />
      {actionError && <AdminError>{actionError}</AdminError>}

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.4fr)_minmax(300px,0.8fr)]">
        <div className="space-y-5">
          <DatabaseOrderStatusTimeline order={order} />
          <AdminPanel
            subtitle="Status changes are saved and recorded in the order history."
            title="Fulfilment status"
          >
            <label className="block max-w-sm text-xs font-semibold text-on-surface-variant">
              Order status
              <select
                className="mt-1.5 min-h-11 w-full rounded-xl border border-border-subtle bg-white px-3 text-sm font-semibold text-foreground outline-none focus:border-primary"
                disabled={isSaving}
                onChange={(event) => {
                  const nextStatus = statusOptions.find(
                    (status) => status === event.target.value,
                  );
                  if (nextStatus && nextStatus !== order.status) {
                    void changeStatus(nextStatus);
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
            </label>
            <p className="mt-3 text-xs leading-5 text-text-muted">
              Cancellation is available only before processing. Cancelled
              orders cannot be reopened.
            </p>
          </AdminPanel>

          <AdminPanel title={`Items (${itemCount})`}>
            {order.items.length === 0 ? (
              <p className="text-sm text-text-muted">
                This order has no item records.
              </p>
            ) : (
              <ul className="divide-y divide-border-subtle">
                {order.items.map((item) => (
                  <li
                    className="flex items-center gap-3 py-4 first:pt-0 last:pb-0"
                    key={item.id}
                  >
                    <div className="relative grid size-14 shrink-0 place-items-center overflow-hidden rounded-xl bg-surface-container-low">
                      {item.image ? (
                        <Image
                          alt={item.imageAlt}
                          className="object-contain p-1"
                          fill
                          sizes="56px"
                          src={item.image}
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
                    <div className="min-w-0 flex-1">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-text-muted">
                        {item.brand}
                      </p>
                      <p className="mt-0.5 line-clamp-2 text-sm font-semibold text-foreground">
                        {item.name}
                      </p>
                      <p className="mt-1 text-xs text-text-muted">
                        {item.selectedVariant} · Qty {item.quantity}
                      </p>
                    </div>
                    <p className="shrink-0 text-right text-sm font-semibold tabular-nums text-foreground">
                      {formatPrice(item.unitPrice * item.quantity)}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </AdminPanel>
        </div>

        <div className="space-y-5">
          <AdminPanel title="Customer">
            <p className="font-semibold text-foreground">
              {order.customer.name}
            </p>
            <a
              className="mt-1 block break-all text-sm text-primary hover:underline"
              href={`mailto:${order.customer.email}`}
            >
              {order.customer.email}
            </a>
            <p className="mt-1 text-sm text-text-muted">
              {order.customer.phone || "No phone provided"}
            </p>
            <address className="mt-4 border-t border-border-subtle pt-4 text-sm not-italic leading-6 text-on-surface-variant">
              <p>{order.shippingAddress.addressLine1}</p>
              {order.shippingAddress.addressLine2 && (
                <p>{order.shippingAddress.addressLine2}</p>
              )}
              <p>
                {order.shippingAddress.city}, {order.shippingAddress.state}{" "}
                {order.shippingAddress.postalCode}
              </p>
              <p>{order.shippingAddress.country}</p>
            </address>
          </AdminPanel>
          <AdminPanel title="Payment summary">
            <dl className="space-y-3 text-sm">
              <div className="flex justify-between gap-3">
                <dt className="text-text-muted">Subtotal</dt>
                <dd className="tabular-nums text-foreground">
                  {formatPrice(order.summary.subtotal)}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-text-muted">Discount</dt>
                <dd className="tabular-nums text-foreground">
                  −{formatPrice(order.summary.discount)}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-text-muted">
                  {order.shippingMethod === "EXPRESS"
                    ? "Express delivery"
                    : "Standard delivery"}
                </dt>
                <dd className="tabular-nums text-foreground">
                  {order.summary.shipping
                    ? formatPrice(order.summary.shipping)
                    : "FREE"}
                </dd>
              </div>
              <div className="flex justify-between gap-3 border-t border-border-subtle pt-3 font-bold">
                <dt className="text-foreground">Total</dt>
                <dd className="tabular-nums text-primary">
                  {formatPrice(order.summary.total)}
                </dd>
              </div>
              {payment && (
                <>
                  <div className="flex justify-between gap-3 border-t border-border-subtle pt-3">
                    <dt className="text-text-muted">Payment method</dt>
                    <dd className="text-right text-foreground">
                      {paymentMethodLabel(payment.method)}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-text-muted">Payment status</dt>
                    <dd className="text-right text-foreground">
                      {payment.status.replaceAll("_", " ")}
                    </dd>
                  </div>
                </>
              )}
              <div className="flex justify-between gap-3">
                <dt className="text-text-muted">Estimated delivery</dt>
                <dd className="text-right text-foreground">
                  {formatAdminDate(order.estimatedDelivery)}
                </dd>
              </div>
            </dl>
          </AdminPanel>
        </div>
      </div>
    </>
  );
}
