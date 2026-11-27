"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { fetchAccountData } from "../../lib/account-client";
import { formatPrice } from "../../lib/format-price";
import { ORDER_STATUS_LABELS, type UserOrder } from "../../lib/orders-client";
import { useAuth } from "../account/auth-provider";
import { DatabaseOrderStatusTimeline } from "./order-status-timeline";

function formatOrderDate(value: string) {
  return new Date(value).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function formatPaymentMethod(method: UserOrder["payments"][number]["method"]) {
  if (method === "COD") return "Cash on Delivery";
  return method === "UPI" ? "UPI" : "Debit / Credit Card";
}

function DatabaseOrderDetail({ order }: { order: UserOrder }) {
  const quantity = order.items.reduce((total, item) => total + item.quantity, 0);
  const payment = order.payments[0];

  return (
    <main className="min-h-[60vh] bg-background">
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
        <Link
          className="text-sm font-semibold text-primary hover:underline"
          href="/orders"
        >
          ← Back to My Orders
        </Link>
        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-primary">
              Order details
            </p>
            <h1 className="mt-1 break-all font-display text-2xl font-bold text-foreground sm:text-3xl">
              #{order.reference}
            </h1>
            <p className="mt-2 text-sm text-text-muted">
              Placed {formatOrderDate(order.placedAt)}
            </p>
          </div>
          <span
            className={`w-fit rounded-full px-3 py-1.5 text-sm font-semibold ${
              order.status === "CANCELLED"
                ? "bg-feedback-danger/10 text-feedback-danger"
                : order.status === "DELIVERED"
                  ? "bg-feedback-success/10 text-feedback-success"
                  : "bg-primary-fixed text-primary"
            }`}
          >
            {ORDER_STATUS_LABELS[order.status]}
          </span>
        </div>

        <div className="mt-6 space-y-6">
          <DatabaseOrderStatusTimeline order={order} />

          <section className="rounded-2xl bg-surface-card p-4 shadow-sm sm:p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-lg font-bold text-foreground">
                  Products
                </h2>
                <p className="mt-1 text-sm text-text-muted">
                  Estimated delivery:{" "}
                  {order.estimatedDelivery
                    ? formatOrderDate(order.estimatedDelivery)
                    : "To be confirmed"}
                </p>
              </div>
              <span className="text-sm font-semibold text-foreground">
                {quantity} item{quantity === 1 ? "" : "s"}
              </span>
            </div>
            <ul className="divide-y divide-border-subtle">
              {order.items.map((item) => (
                <li
                  className="flex min-w-0 items-center gap-3 py-4 first:pt-0 last:pb-0 sm:gap-4"
                  key={item.id}
                >
                  <div className="relative grid size-16 shrink-0 place-items-center overflow-hidden rounded-xl bg-surface-container-low sm:size-20">
                    {item.image ? (
                      <Image
                        alt={item.imageAlt}
                        className="object-contain p-1"
                        fill
                        sizes="(max-width: 639px) 64px, 80px"
                        src={item.image}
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
                    <p className="text-[10px] font-bold uppercase tracking-wider text-primary">
                      {item.brand}
                    </p>
                    <h3 className="mt-1 line-clamp-2 text-sm font-semibold text-foreground">
                      {item.name}
                    </h3>
                    <p className="mt-1 text-xs text-text-muted">
                      {item.selectedColor ? `${item.selectedColor} · ` : ""}
                      {item.selectedVariant} · Qty: {item.quantity}
                    </p>
                  </div>
                  <p className="shrink-0 text-right text-sm font-bold tabular-nums text-foreground">
                    {formatPrice(item.unitPrice * item.quantity)}
                    <span className="mt-1 block text-xs font-normal text-text-muted">
                      {formatPrice(item.unitPrice)} each
                    </span>
                  </p>
                </li>
              ))}
            </ul>
            <dl className="mt-4 space-y-3 border-t border-border-subtle pt-4 text-sm">
              <div className="flex justify-between gap-3 text-on-surface-variant">
                <dt>Subtotal</dt>
                <dd>{formatPrice(order.summary.subtotal)}</dd>
              </div>
              {order.summary.discount > 0 && (
                <div className="flex justify-between gap-3 text-feedback-success">
                  <dt>Discount</dt>
                  <dd>−{formatPrice(order.summary.discount)}</dd>
                </div>
              )}
              <div className="flex justify-between gap-3 text-on-surface-variant">
                <dt>Shipping</dt>
                <dd>
                  {order.summary.shipping === 0
                    ? "FREE"
                    : formatPrice(order.summary.shipping)}
                </dd>
              </div>
              <div className="flex justify-between gap-3 border-t border-border-subtle pt-4 font-bold text-foreground">
                <dt>Order total</dt>
                <dd className="text-primary">
                  {formatPrice(order.summary.total)}
                </dd>
              </div>
            </dl>
          </section>

          <section className="rounded-2xl bg-surface-card p-4 shadow-sm sm:p-6">
            <h2 className="font-display text-lg font-bold text-foreground">
              Delivery details
            </h2>
            <address className="mt-3 space-y-1 text-sm not-italic leading-5 text-on-surface-variant">
              <p className="font-semibold text-foreground">{order.customer.name}</p>
              <p>{order.shippingAddress.addressLine1}</p>
              {order.shippingAddress.addressLine2 && (
                <p>{order.shippingAddress.addressLine2}</p>
              )}
              <p>
                {order.shippingAddress.city}, {order.shippingAddress.state}{" "}
                {order.shippingAddress.postalCode}
              </p>
              <p>{order.shippingAddress.country}</p>
              <p>{order.customer.phone}</p>
            </address>
            <p className="mt-3 text-xs text-text-muted">
              {order.shippingMethod === "EXPRESS"
                ? "Express Delivery"
                : "Standard Delivery"}
            </p>
          </section>

          <section className="rounded-2xl bg-surface-card p-4 shadow-sm sm:p-6">
            <h2 className="font-display text-lg font-bold text-foreground">
              Payment
            </h2>
            {payment ? (
              <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-text-muted">Method</dt>
                  <dd className="mt-1 font-semibold text-foreground">
                    {formatPaymentMethod(payment.method)}
                  </dd>
                </div>
                <div>
                  <dt className="text-text-muted">Status</dt>
                  <dd className="mt-1 font-semibold text-foreground">
                    {payment.status.replaceAll("_", " ")}
                  </dd>
                </div>
              </dl>
            ) : (
              <p className="mt-2 text-sm text-text-muted">
                Payment information is not available.
              </p>
            )}
          </section>

          {order.status !== "CANCELLED" && order.status !== "DELIVERED" && (
            <p className="text-sm leading-5 text-text-muted">
              Self-service cancellation is not available for account orders.
              Contact{" "}
              <a
                className="font-semibold text-primary hover:underline"
                href="mailto:support@shopease.com"
              >
                customer support
              </a>{" "}
              if you need help.
            </p>
          )}
        </div>
      </div>
    </main>
  );
}

export function OrderDetailPage({ reference }: { reference: string }) {
  const { isLoaded: isAuthLoaded, loadError: authLoadError } = useAuth();
  const [databaseOrder, setDatabaseOrder] = useState<UserOrder | null>(null);
  const [loadedKey, setLoadedKey] = useState("");
  const [loadError, setLoadError] = useState<string | null>(null);
  const [loadErrorKey, setLoadErrorKey] = useState("");
  const [requestAttempt, setRequestAttempt] = useState(0);
  const requestKey = `${reference}:${requestAttempt}`;
  const isLoaded = isAuthLoaded && loadedKey === requestKey;

  useEffect(() => {
    if (!isAuthLoaded || authLoadError) return;

    let cancelled = false;
    const controller = new AbortController();
    const attempt = requestAttempt;

    void fetchAccountData<UserOrder>(
      `/api/orders/${encodeURIComponent(reference)}`,
      { signal: controller.signal },
    )
      .then((order) => {
        if (!cancelled && attempt === requestAttempt) {
          setDatabaseOrder(order);
        }
      })
      .catch((error: unknown) => {
        if (!cancelled && attempt === requestAttempt) {
          setDatabaseOrder(null);
          setLoadErrorKey(requestKey);
          setLoadError(
            error instanceof Error
              ? error.message
              : "This order could not be loaded.",
          );
        }
      })
      .finally(() => {
        if (!cancelled && attempt === requestAttempt) {
          setLoadedKey(requestKey);
        }
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [authLoadError, isAuthLoaded, reference, requestAttempt, requestKey]);

  const requestError = loadErrorKey === requestKey ? loadError : null;

  if (authLoadError) {
    return (
      <main className="min-h-[55vh] bg-background px-4 py-12 sm:px-6">
        <section className="mx-auto max-w-xl rounded-2xl bg-surface-card p-6 text-center shadow-sm sm:p-10">
          <h1 className="font-display text-2xl font-bold text-foreground">
            Account status unavailable
          </h1>
          <p className="mt-3 text-sm leading-6 text-feedback-danger" role="alert">
            {authLoadError}
          </p>
          <Link
            className="mt-6 inline-flex h-11 items-center justify-center rounded-xl bg-primary-container px-5 text-sm font-semibold text-white transition hover:bg-primary"
            href="/orders"
          >
            Back to My Orders
          </Link>
        </section>
      </main>
    );
  }

  if (!isLoaded) {
    return (
      <main
        aria-busy="true"
        className="mx-auto min-h-[50vh] max-w-5xl px-4 py-12 text-sm text-text-muted sm:px-6"
      >
        Loading order details...
      </main>
    );
  }

  if (requestError || !databaseOrder) {
    return (
      <main className="min-h-[55vh] bg-background px-4 py-12 sm:px-6">
        <section className="mx-auto max-w-xl rounded-2xl bg-surface-card p-6 text-center shadow-sm sm:p-10">
          <h1 className="font-display text-2xl font-bold text-foreground">
            Order not found
          </h1>
          <p className="mt-3 text-sm leading-6 text-text-muted" role="alert">
            {requestError ?? "This order could not be found."}
          </p>
          <button
            className="mt-5 inline-flex h-10 items-center justify-center rounded-lg border border-border-subtle px-4 text-sm font-semibold text-primary transition hover:bg-primary-fixed/30"
            onClick={() => setRequestAttempt((attempt) => attempt + 1)}
            type="button"
          >
            Try again
          </button>
          <Link
            className="mt-6 inline-flex h-11 items-center justify-center rounded-xl bg-primary-container px-5 text-sm font-semibold text-white transition hover:bg-primary"
            href="/orders"
          >
            Back to My Orders
          </Link>
        </section>
      </main>
    );
  }

  return <DatabaseOrderDetail order={databaseOrder} />;
}
