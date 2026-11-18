"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { formatPrice } from "../../lib/format-price";
import { fetchAccountData } from "../../lib/account-client";
import { getDemoOrders, type DemoOrder } from "../../lib/demo-orders";
import { useAuth } from "../account/auth-provider";
import { OrderStatusTimeline } from "./order-status-timeline";

type ServerOrderConfirmation = {
  reference: string;
  status: string;
  placedAt: string;
  estimatedDelivery: string | null;
  shippingMethod: "STANDARD" | "EXPRESS";
  customer: { name: string; email: string; phone: string };
  shippingAddress: {
    addressLine1: string;
    addressLine2: string | null;
    city: string;
    state: string;
    postalCode: string;
    country: string;
  };
  summary: {
    subtotal: number;
    discount: number;
    discountedSubtotal: number;
    shipping: number;
    total: number;
  };
  items: {
    id: string;
    name: string;
    brand: string;
    quantity: number;
    selectedColor: string | null;
    selectedVariant: string;
    unitPrice: number;
  }[];
};

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatDateTime(value: string) {
  return new Date(value).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function shippingName(method: DemoOrder["shippingMethod"]) {
  return method === "express" ? "Express Delivery" : "Standard Delivery";
}

function paymentName(method: DemoOrder["paymentMethod"]) {
  if (method === "cod") {
    return "Cash on Delivery";
  }
  return method === "upi" ? "UPI" : "Debit / Credit Card";
}

function formatShippingMethod(method: ServerOrderConfirmation["shippingMethod"]) {
  return method === "EXPRESS" ? "Express Delivery" : "Standard Delivery";
}

function ServerOrderConfirmationView({
  order,
}: {
  order: ServerOrderConfirmation;
}) {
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

        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(280px,0.8fr)]">
          <section className="rounded-2xl bg-surface-card p-4 shadow-sm sm:p-6">
            <h2 className="font-display text-lg font-bold text-foreground">
              Items in Your Order
            </h2>
            <ul className="mt-4 divide-y divide-border-subtle">
              {order.items.map((item) => (
                <li className="flex justify-between gap-4 py-4 first:pt-0" key={item.id}>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-primary">
                      {item.brand}
                    </p>
                    <h3 className="mt-1 text-sm font-semibold text-foreground">
                      {item.name}
                    </h3>
                    <p className="mt-1 text-xs text-text-muted">
                      {item.selectedColor ? `${item.selectedColor} · ` : ""}
                      {item.selectedVariant} · Qty: {item.quantity}
                    </p>
                  </div>
                  <span className="shrink-0 text-sm font-semibold tabular-nums text-foreground">
                    {formatPrice(item.unitPrice * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>
            <dl className="mt-3 space-y-3 border-t border-border-subtle pt-4 text-sm">
              <div className="flex justify-between gap-3 text-on-surface-variant">
                <dt>Subtotal</dt>
                <dd>{formatPrice(order.summary.subtotal)}</dd>
              </div>
              <div className="flex justify-between gap-3 text-feedback-success">
                <dt>Discount</dt>
                <dd>−{formatPrice(order.summary.discount)}</dd>
              </div>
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
              </address>
              <p className="mt-3 text-xs text-text-muted">
                {formatShippingMethod(order.shippingMethod)}
              </p>
              <p className="mt-1 text-xs text-text-muted">
                Estimated delivery:{" "}
                {order.estimatedDelivery
                  ? formatDate(order.estimatedDelivery)
                  : "To be confirmed"}
              </p>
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
    </main>
  );
}

function downloadDemoInvoice(order: DemoOrder) {
  const invoiceLines = [
    "ShopEase — DEMO INVOICE",
    "This sample is not a tax invoice or proof of payment.",
    "",
    `Order reference: ${order.reference}`,
    `Order date: ${formatDateTime(order.placedAt)}`,
    "",
    "DELIVERY ADDRESS",
    order.contact.fullName,
    order.address.addressLine1,
    ...(order.address.addressLine2 ? [order.address.addressLine2] : []),
    `${order.address.city}, ${order.address.state} ${order.address.postalCode}`,
    "India",
    "",
    "ITEMS",
    ...order.items.map(
      (item) =>
        `${item.name} (${item.selectedVariant}) × ${item.quantity}: ${formatPrice(item.unitPrice * item.quantity)}`,
    ),
    "",
    `Subtotal: ${formatPrice(order.summary.subtotal)}`,
    `Discount: -${formatPrice(order.summary.discount)}`,
    `${shippingName(order.shippingMethod)}: ${order.summary.shipping === 0 ? "FREE" : formatPrice(order.summary.shipping)}`,
    `Total: ${formatPrice(order.summary.total)}`,
    "",
    `Payment method: ${paymentName(order.paymentMethod)} (demo; no payment processed)`,
  ];

  const invoice = new Blob([invoiceLines.join("\r\n")], {
    type: "text/plain;charset=utf-8",
  });
  const downloadUrl = URL.createObjectURL(invoice);
  const downloadLink = document.createElement("a");
  downloadLink.href = downloadUrl;
  downloadLink.download = `ShopEase-Demo-Invoice-${order.reference}.txt`;
  document.body.append(downloadLink);
  downloadLink.click();
  downloadLink.remove();
  window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000);
}

function OrderItems({ order }: { order: DemoOrder }) {
  const quantity = order.items.reduce((total, item) => total + item.quantity, 0);

  return (
    <section className="rounded-2xl bg-surface-card p-4 shadow-sm sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-lg font-bold text-foreground">
            Items in Your Order ({quantity})
          </h2>
          <p className="mt-1 text-xs text-text-muted">
            Order reference {order.reference}
          </p>
        </div>
        <span className="rounded-full bg-secondary-container px-3 py-1 text-xs font-semibold text-on-secondary-fixed">
          Demo order
        </span>
      </div>

      <ul className="divide-y divide-border-subtle">
        {order.items.map((item) => (
          <li
            className="flex min-w-0 gap-3 py-4 first:pt-0 last:pb-0 sm:gap-4"
            key={`${item.productId}-${item.selectedColor ?? ""}-${item.selectedVariant}`}
          >
            <div className="relative size-20 shrink-0 overflow-hidden rounded-xl bg-surface-container-low sm:size-24">
              <Image
                alt={item.imageAlt}
                className="object-contain p-2"
                fill
                sizes="(max-width: 639px) 80px, 96px"
                src={item.image}
              />
            </div>
            <div className="flex min-w-0 flex-1 flex-col justify-between gap-2 sm:flex-row sm:items-center">
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-wider text-primary">
                  {item.brand}
                </p>
                <h3 className="mt-1 line-clamp-2 text-sm font-semibold leading-5 text-foreground">
                  {item.name}
                </h3>
                <p className="mt-1 text-xs text-text-muted">
                  {item.selectedColor ? `Color: ${item.selectedColor} · ` : ""}
                  Variant: {item.selectedVariant} · Qty: {item.quantity}
                </p>
              </div>
              <p className="shrink-0 text-sm font-bold tabular-nums text-foreground sm:text-right">
                {formatPrice(item.unitPrice * item.quantity)}
                <span className="mt-1 block text-xs font-normal text-text-muted">
                  {formatPrice(item.unitPrice)} each
                </span>
              </p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

function OrderTotals({ order }: { order: DemoOrder }) {
  const rows = [
    { label: "Subtotal", value: formatPrice(order.summary.subtotal) },
    {
      label: "Discount",
      value: `−${formatPrice(order.summary.discount)}`,
      isDiscount: true,
    },
    {
      label: shippingName(order.shippingMethod),
      value:
        order.summary.shipping === 0
          ? "FREE"
          : formatPrice(order.summary.shipping),
    },
  ];

  return (
    <section className="rounded-2xl bg-surface-card p-4 shadow-sm sm:p-6">
      <h2 className="font-display text-lg font-bold text-foreground">
        Payment Summary
      </h2>
      <dl className="mt-4 space-y-3">
        {rows.map((row) => (
          <div
            className={`flex justify-between gap-3 text-sm ${
              row.isDiscount ? "text-feedback-success" : "text-on-surface-variant"
            }`}
            key={row.label}
          >
            <dt>{row.label}</dt>
            <dd className="tabular-nums">{row.value}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-4 flex items-baseline justify-between gap-3 rounded-xl bg-surface-container-low p-4">
        <span className="font-semibold text-foreground">Final Total</span>
        <span className="font-display text-2xl font-bold tabular-nums text-primary">
          {formatPrice(order.summary.total)}
        </span>
      </div>
      <p className="mt-3 text-xs leading-5 text-text-muted">
        Demo summary only. No payment has been processed.
      </p>
    </section>
  );
}

export function OrderSuccessPage() {
  const { user, isLoaded: isAuthLoaded } = useAuth();
  const [demoOrder, setDemoOrder] = useState<DemoOrder | null>(null);
  const [serverOrder, setServerOrder] =
    useState<ServerOrderConfirmation | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [loadedUserId, setLoadedUserId] = useState<string | null>(null);
  const [orderOwnerId, setOrderOwnerId] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [invoiceError, setInvoiceError] = useState<string | null>(null);
  const currentUserId = user?.id ?? null;

  useEffect(() => {
    if (!isAuthLoaded) return;

    let active = true;
    async function loadOrder() {
      try {
        const orderReference = new URLSearchParams(window.location.search).get(
          "ref",
        );
        if (user && !orderReference) {
          throw new Error("The order reference is missing.");
        }
        if (user && orderReference) {
          const savedOrder = await fetchAccountData<ServerOrderConfirmation>(
            `/api/orders/${encodeURIComponent(orderReference)}`,
          );
          if (active) {
            setServerOrder(savedOrder);
            setDemoOrder(null);
            setOrderOwnerId(currentUserId);
            setLoadError(null);
          }
          return;
        }

        const orders = getDemoOrders();
        const savedOrder = orderReference
          ? orders.find((item) => item.reference === orderReference)
          : orders[0];
        if (active) {
          setDemoOrder(savedOrder ?? null);
          setServerOrder(null);
          setOrderOwnerId(currentUserId);
          setLoadError(null);
        }
      } catch (error) {
        if (active) {
          console.error("Unable to load the ShopEase order confirmation.", error);
          setLoadError(
            error instanceof Error
              ? error.message
              : "This order confirmation could not be loaded.",
          );
        }
      } finally {
        if (active) {
          setLoadedUserId(currentUserId);
          setIsLoaded(true);
        }
      }
    }

    void loadOrder();
    return () => {
      active = false;
    };
  }, [currentUserId, isAuthLoaded, user]);

  const isOrderLoaded =
    isAuthLoaded && isLoaded && loadedUserId === currentUserId;
  const visibleOrder = orderOwnerId === currentUserId ? demoOrder : null;
  const visibleServerOrder =
    orderOwnerId === currentUserId ? serverOrder : null;

  if (!isOrderLoaded) {
    return (
      <main
        aria-busy="true"
        className="mx-auto min-h-[50vh] max-w-7xl px-4 py-12 text-sm text-text-muted sm:px-6 lg:px-8"
      >
        Loading your order confirmation...
      </main>
    );
  }

  if (!visibleOrder) {
    if (visibleServerOrder) {
      return <ServerOrderConfirmationView order={visibleServerOrder} />;
    }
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

  const order = visibleOrder;
  const firstName = order.contact.fullName.trim().split(/\s+/)[0];
  const placedDate = formatDateTime(order.placedAt);
  const estimatedDelivery = formatDate(order.estimatedDelivery);

  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <section className="mx-auto mb-8 max-w-3xl text-center">
          <span className="mx-auto grid size-16 place-items-center rounded-full bg-feedback-success text-3xl font-bold text-white shadow-lg shadow-feedback-success/20">
            ✓
          </span>
          <span className="mx-auto mt-4 inline-flex items-center gap-2 rounded-full bg-secondary-container px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-on-secondary-fixed">
            <span className="size-2 rounded-full bg-feedback-success" />
            Order placed
          </span>
          <h1 className="mt-3 font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Thank you for your order, {firstName}!
          </h1>
          <p className="mx-auto mt-2 max-w-2xl text-sm leading-6 text-text-muted sm:text-base">
            Order{" "}
            <span className="font-semibold text-foreground">
              #{order.reference}
            </span>{" "}
            has been placed. Your order details are saved in this browser.
          </p>
          <p className="mt-2 text-xs leading-5 text-text-muted">
            Demo checkout only — no order was sent to a server and no payment was processed.
          </p>

          <dl className="mt-6 grid gap-3 text-left sm:grid-cols-3">
            <div className="rounded-xl bg-surface-card p-4 shadow-sm">
              <dt className="text-[10px] font-bold uppercase tracking-wider text-text-muted">
                Order placed
              </dt>
              <dd className="mt-1 text-sm font-semibold text-foreground">
                {placedDate}
              </dd>
            </div>
            <div className="rounded-xl bg-surface-card p-4 shadow-sm">
              <dt className="text-[10px] font-bold uppercase tracking-wider text-text-muted">
                Shipping method
              </dt>
              <dd className="mt-1 text-sm font-semibold text-foreground">
                {shippingName(order.shippingMethod)}
              </dd>
            </div>
            <div className="rounded-xl bg-surface-card p-4 shadow-sm">
              <dt className="text-[10px] font-bold uppercase tracking-wider text-text-muted">
                Estimated delivery
              </dt>
              <dd className="mt-1 text-sm font-semibold text-feedback-success">
                {estimatedDelivery}
              </dd>
            </div>
          </dl>
        </section>

        <div className="space-y-6">
          <OrderStatusTimeline order={order} />

          <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(300px,0.8fr)]">
            <div className="space-y-6">
              <OrderItems order={order} />
              <OrderTotals order={order} />
            </div>

            <div className="space-y-6">
              <section className="rounded-2xl bg-surface-card p-4 shadow-sm sm:p-6">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="font-display text-lg font-bold text-foreground">
                    Delivery Address
                  </h2>
                  <span className="rounded-full bg-feedback-success/10 px-2.5 py-1 text-[10px] font-semibold text-feedback-success">
                    Saved
                  </span>
                </div>
                <address className="mt-4 space-y-1 text-sm not-italic leading-5 text-on-surface-variant">
                  <p className="font-semibold text-foreground">
                    {order.contact.fullName}
                  </p>
                  <p>{order.address.addressLine1}</p>
                  {order.address.addressLine2 && (
                    <p>{order.address.addressLine2}</p>
                  )}
                  <p>
                    {order.address.city}, {order.address.state}{" "}
                    {order.address.postalCode}
                  </p>
                  <p>India</p>
                  <p className="pt-2">{order.contact.phone}</p>
                  <p className="break-all">{order.contact.email}</p>
                </address>
              </section>

              <section className="rounded-2xl bg-surface-card p-4 shadow-sm sm:p-6">
                <h2 className="font-display text-lg font-bold text-foreground">
                  Shipping & Payment
                </h2>
                <dl className="mt-4 space-y-4 text-sm">
                  <div>
                    <dt className="text-xs text-text-muted">Shipping method</dt>
                    <dd className="mt-1 font-semibold text-foreground">
                      {shippingName(order.shippingMethod)}
                    </dd>
                    <dd className="mt-0.5 text-xs text-text-muted">
                      Estimated delivery {estimatedDelivery}
                    </dd>
                  </div>
                  <div className="border-t border-border-subtle pt-4">
                    <dt className="text-xs text-text-muted">Payment method</dt>
                    <dd className="mt-1 font-semibold text-foreground">
                      {paymentName(order.paymentMethod)}
                    </dd>
                    <dd className="mt-0.5 text-xs text-text-muted">
                      Sample selection only; no payment was processed.
                    </dd>
                  </div>
                </dl>
              </section>
            </div>
          </div>

          <section className="rounded-2xl bg-surface-card p-4 shadow-sm sm:p-6">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <h2 className="font-display text-lg font-bold text-foreground">
                  Need a copy of your order?
                </h2>
                <p className="mt-1 text-sm leading-5 text-text-muted">
                  Download a sample invoice for this demo order. It is not a tax invoice.
                </p>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row">
                <Link
                  className="inline-flex h-11 items-center justify-center rounded-xl bg-primary-container px-5 text-sm font-semibold text-white transition hover:bg-primary"
                  href={`/orders/${encodeURIComponent(order.reference)}`}
                >
                  Track This Order
                </Link>
                <Link
                  className="inline-flex h-11 items-center justify-center rounded-xl border border-border-subtle px-5 text-sm font-semibold text-foreground transition hover:bg-surface-container-low"
                  href="/orders"
                >
                  Order History
                </Link>
                <button
                  className="inline-flex h-11 items-center justify-center rounded-xl border border-border-subtle px-5 text-sm font-semibold text-foreground transition hover:bg-surface-container-low"
                  onClick={() => {
                    try {
                      downloadDemoInvoice(order);
                      setInvoiceError(null);
                    } catch (error) {
                      console.error(
                        "Unable to download the ShopEase demo invoice.",
                        error,
                      );
                      setInvoiceError(
                        "The demo invoice could not be downloaded in this browser.",
                      );
                    }
                  }}
                  type="button"
                >
                  Download Invoice (Demo)
                </button>
              </div>
            </div>
            {invoiceError && (
              <p className="mt-3 text-sm text-feedback-danger" role="alert">
                {invoiceError}
              </p>
            )}
            <Link
              className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
              href="/products"
            >
              Continue Shopping <span aria-hidden="true">→</span>
            </Link>
          </section>
        </div>
      </div>
    </main>
  );
}
