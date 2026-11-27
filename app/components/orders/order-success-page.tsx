"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { formatPrice } from "../../lib/format-price";
import { fetchAccountData } from "../../lib/account-client";
import { useAuth } from "../account/auth-provider";
import { DatabaseOrderStatusTimeline } from "./order-status-timeline";
import { type UserOrder } from "../../lib/orders-client";

function formatOrderDate(value: string) {
  return new Date(value).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatPaymentMethod(
  method: UserOrder["payments"][number]["method"],
) {
  if (method === "COD") return "Cash on Delivery";
  return method === "UPI" ? "UPI" : "Debit / Credit Card";
}

function formatShippingMethod(method: UserOrder["shippingMethod"]) {
  return method === "EXPRESS" ? "Express Delivery" : "Standard Delivery";
}

function OrderConfirmationView({ order }: { order: UserOrder }) {
  const payment = order.payments[0];

  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
        <section className="mx-auto mb-8 max-w-3xl text-center">
          <span className="mx-auto grid size-16 place-items-center rounded-full bg-feedback-success text-3xl font-bold text-white shadow-lg shadow-feedback-success/20">
            ✓
          </span>
          <h1 className="mt-4 font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Thank you for your order, {order.customer.name.trim().split(/\s+/)[0]}!
          </h1>
          <p className="mt-2 text-sm leading-6 text-text-muted">
            Order <span className="font-semibold text-foreground">#{order.reference}</span> has been placed.
          </p>
        </section>

        <div className="mt-6 space-y-6">
          <DatabaseOrderStatusTimeline order={order} />

          <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(280px,0.8fr)]">
            <section className="rounded-2xl bg-surface-card p-4 shadow-sm sm:p-6">
              <h2 className="font-display text-lg font-bold text-foreground">
                Items in Your Order
              </h2>
              <ul className="mt-4 divide-y divide-border-subtle">
                {order.items.map((item) => (
                  <li
                    className="flex justify-between gap-4 py-4 first:pt-0"
                    key={item.id}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className="relative size-20 shrink-0 overflow-hidden rounded-xl bg-surface-container-low sm:size-24"
                      >
                        {item.image ? (
                          <Image
                            alt={item.imageAlt}
                            className="object-contain p-2"
                            fill
                            sizes="(max-width: 639px) 80px, 96px"
                            src={item.image}
                          />
                        ) : (
                          <span className="text-xs font-bold text-text-muted">
                            SE
                          </span>
                        )}
                      </div>
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-primary">
                          {item.brand}
                        </p>
                        <h3 className="mt-1 line-clamp-2 text-sm font-semibold leading-5 text-foreground">
                          {item.name}
                        </h3>
                        <p className="mt-1 text-xs text-text-muted">
                          {item.selectedColor ? `${item.selectedColor} · ` : ""}
                          Variant: {item.selectedVariant} · Qty: {item.quantity}
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 text-sm font-semibold tabular-nums text-foreground sm:text-right">
                      {formatPrice(item.unitPrice * item.quantity)}
                      <span className="mt-1 block text-xs font-normal text-text-muted">
                        {formatPrice(item.unitPrice)} each
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
              <dl className="mt-3 space-y-3 border-t border-border-subtle pt-4 text-sm">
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
                  <dt>Total</dt>
                  <dd className="text-primary">{formatPrice(order.summary.total)}</dd>
                </div>
              </dl>
            </section>

            <aside className="space-y-5">
              <section className="rounded-2xl bg-surface-card p-5 shadow-sm">
                <h2 className="font-display text-lg font-bold text-foreground">
                  Delivery Details
                </h2>
                <p className="mt-3 text-sm font-semibold text-foreground">
                  {order.customer.name}
                </p>
                <address className="mt-1 space-y-1 text-sm not-italic leading-5 text-on-surface-variant">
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
                  {formatShippingMethod(order.shippingMethod)}
                </p>
                <p className="mt-1 text-xs text-text-muted">
                  Estimated delivery:{" "}
                  {order.estimatedDelivery
                    ? formatOrderDate(order.estimatedDelivery)
                    : "To be confirmed"}
                </p>
              </section>

              <section className="rounded-2xl bg-surface-card p-5 shadow-sm">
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

              <Link
                className="flex h-11 items-center justify-center rounded-xl border border-border-subtle px-5 text-sm font-semibold text-primary transition hover:bg-primary-fixed/30"
                href={`/orders/${encodeURIComponent(order.reference)}`}
              >
                Track This Order
              </Link>
              <Link
                className="flex h-11 items-center justify-center rounded-xl bg-primary-container px-5 text-sm font-semibold text-white transition hover:bg-primary"
                href="/products"
              >
                Continue Shopping
              </Link>
            </aside>
          </div>
        </div>
      </div>
    </main>
  );
}

export function OrderSuccessPage() {
  const { isLoaded: isAuthLoaded } = useAuth();
  const [order, setOrder] = useState<UserOrder | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    if (!isAuthLoaded) return;

    let active = true;
    async function loadOrder() {
      try {
        const orderReference = new URLSearchParams(window.location.search).get(
          "ref",
        );
        if (!orderReference) {
          throw new Error("The order reference is missing.");
        }

        const savedOrder = await fetchAccountData<UserOrder>(
          `/api/orders/${encodeURIComponent(orderReference)}`,
        );
        if (active) {
          setOrder(savedOrder);
          setLoadError(null);
        }
      } catch (error) {
        if (active) {
          console.error(
            "Unable to load the ShopEase order confirmation.",
            error,
          );
          setLoadError(
            error instanceof Error
              ? error.message
              : "This order confirmation could not be loaded.",
          );
        }
      } finally {
        if (active) {
          setIsLoaded(true);
        }
      }
    }

    void loadOrder();
    return () => {
      active = false;
    };
  }, [isAuthLoaded]);

  if (!isAuthLoaded || !isLoaded) {
    return (
      <main
        aria-busy="true"
        className="mx-auto min-h-[50vh] max-w-7xl px-4 py-12 text-sm text-text-muted sm:px-6 lg:px-8"
      >
        Loading your order confirmation...
      </main>
    );
  }

  if (loadError || !order) {
    return (
      <main className="min-h-[55vh] bg-background px-4 py-12 sm:px-6 lg:px-8">
        <section className="mx-auto max-w-xl rounded-2xl bg-surface-card p-6 text-center shadow-sm sm:p-10">
          <h1 className="font-display text-2xl font-bold text-foreground">
            Order confirmation unavailable
          </h1>
          <p className="mt-3 text-sm leading-6 text-text-muted" role="alert">
            {loadError ??
              "We could not find a saved order for this confirmation link."}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              className="inline-flex h-11 items-center justify-center rounded-xl bg-primary-container px-5 text-sm font-semibold text-white transition hover:bg-primary"
              href="/orders"
            >
              View My Orders
            </Link>
            <Link
              className="inline-flex h-11 items-center justify-center rounded-xl border border-border-subtle px-5 text-sm font-semibold text-foreground transition hover:bg-surface-container-low"
              href="/products"
            >
              Continue Shopping
            </Link>
          </div>
        </section>
      </main>
    );
  }

  return <OrderConfirmationView order={order} />;
}
