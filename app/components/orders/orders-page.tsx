"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { fetchAccountData } from "../../lib/account-client";
import {
  getDemoNotifications,
  getDemoOrderStatus,
  getDemoOrders,
  markAllDemoNotificationsRead,
  markDemoNotificationRead,
  type DemoOrder,
  type DemoOrderNotification,
} from "../../lib/demo-orders";
import { formatPrice } from "../../lib/format-price";
import { ORDER_STATUS_LABELS, type UserOrderList } from "../../lib/orders-client";
import { useAuth } from "../account/auth-provider";
import { OrderNotifications } from "./order-notifications";

function formatOrderDate(value: string) {
  return new Date(value).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function DatabaseOrdersView({
  data,
  error,
  onPageChange,
  onRetry,
}: {
  data: UserOrderList | null;
  error: string | null;
  onPageChange: (page: number) => void;
  onRetry: () => void;
}) {
  if (error) {
    return (
      <section className="rounded-2xl bg-surface-card p-6 text-center shadow-sm sm:p-10">
        <p className="text-sm leading-6 text-feedback-danger" role="alert">
          {error}
        </p>
        <button
          className="mt-5 inline-flex h-10 items-center justify-center rounded-lg border border-border-subtle px-4 text-sm font-semibold text-primary transition hover:bg-primary-fixed/30"
          onClick={onRetry}
          type="button"
        >
          Try again
        </button>
      </section>
    );
  }

  if (!data || data.items.length === 0) {
    return (
      <section className="rounded-2xl bg-surface-card p-6 text-center shadow-sm sm:p-10">
        <h2 className="font-display text-xl font-bold text-foreground">
          No orders yet
        </h2>
        <p className="mt-2 text-sm leading-5 text-text-muted">
          Orders placed while signed in will appear here.
        </p>
        <Link
          className="mt-5 inline-flex h-11 items-center justify-center rounded-xl bg-primary-container px-5 text-sm font-semibold text-white transition hover:bg-primary"
          href="/products"
        >
          Browse Products
        </Link>
      </section>
    );
  }

  return (
    <section aria-labelledby="order-history-title">
      <h2
        className="mb-4 font-display text-xl font-bold text-foreground"
        id="order-history-title"
      >
        Order History
      </h2>
      <ul className="space-y-4">
        {data.items.map((order) => {
          const quantity = order.items.reduce(
            (total, item) => total + item.quantity,
            0,
          );
          const firstItem = order.items[0];
          return (
            <li
              className="rounded-2xl bg-surface-card p-4 shadow-sm sm:p-5"
              key={order.reference}
            >
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border-subtle pb-4">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-text-muted">
                    Order ID
                  </p>
                  <h3 className="mt-1 break-all font-semibold text-foreground">
                    #{order.reference}
                  </h3>
                </div>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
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

              <div className="flex flex-col gap-4 py-4 sm:flex-row sm:items-center">
                {firstItem && (
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <div className="relative grid size-16 shrink-0 place-items-center overflow-hidden rounded-lg bg-surface-container-low">
                      {firstItem.image ? (
                        <Image
                          alt={firstItem.imageAlt}
                          className="object-contain p-1"
                          fill
                          sizes="64px"
                          src={firstItem.image}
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
                      <p className="line-clamp-2 text-sm font-semibold text-foreground">
                        {firstItem.name}
                      </p>
                      <p className="mt-1 text-xs text-text-muted">
                        {quantity} item{quantity === 1 ? "" : "s"}
                        {order.items.length > 1
                          ? ` · ${order.items.length} products`
                          : ""}
                      </p>
                    </div>
                  </div>
                )}
                <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end">
                  <div className="sm:text-right">
                    <p className="text-xs text-text-muted">
                      Placed {formatOrderDate(order.placedAt)}
                    </p>
                    <p className="mt-1 text-sm font-bold tabular-nums text-foreground">
                      {formatPrice(order.summary.total)}
                    </p>
                  </div>
                  <Link
                    className="inline-flex h-10 items-center justify-center rounded-lg border border-border-subtle px-4 text-sm font-semibold text-primary transition hover:bg-primary-fixed/30"
                    href={`/orders/${encodeURIComponent(order.reference)}`}
                  >
                    Track Order
                  </Link>
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      {data.pagination.totalPages > 1 && (
        <nav
          aria-label="Order history pages"
          className="mt-5 flex items-center justify-between gap-3"
        >
          <button
            className="min-h-10 rounded-lg border border-border-subtle px-4 text-sm font-semibold text-primary transition hover:bg-primary-fixed/30 disabled:cursor-not-allowed disabled:opacity-50"
            disabled={data.pagination.page <= 1}
            onClick={() => onPageChange(data.pagination.page - 1)}
            type="button"
          >
            Previous
          </button>
          <p aria-live="polite" className="text-sm text-text-muted">
            Page {data.pagination.page} of {data.pagination.totalPages}
          </p>
          <button
            className="min-h-10 rounded-lg border border-border-subtle px-4 text-sm font-semibold text-primary transition hover:bg-primary-fixed/30 disabled:cursor-not-allowed disabled:opacity-50"
            disabled={data.pagination.page >= data.pagination.totalPages}
            onClick={() => onPageChange(data.pagination.page + 1)}
            type="button"
          >
            Next
          </button>
        </nav>
      )}
    </section>
  );
}

export function OrdersPage() {
  const { user, isLoaded: isAuthLoaded, loadError: authLoadError, reload } =
    useAuth();
  const [demoOrders, setDemoOrders] = useState<DemoOrder[]>([]);
  const [databaseOrders, setDatabaseOrders] = useState<UserOrderList | null>(
    null,
  );
  const [notifications, setNotifications] = useState<DemoOrderNotification[]>(
    [],
  );
  const [loadError, setLoadError] = useState<string | null>(null);
  const [loadErrorKey, setLoadErrorKey] = useState("");
  const [notificationError, setNotificationError] = useState<string | null>(
    null,
  );
  const [loadedKey, setLoadedKey] = useState("");
  const [page, setPage] = useState(1);
  const [requestAttempt, setRequestAttempt] = useState(0);
  const [isRetryingAuth, setIsRetryingAuth] = useState(false);
  const requestKey = user
    ? `user:${user.id}:${page}:${requestAttempt}`
    : `guest:${requestAttempt}`;
  const isLoaded = isAuthLoaded && loadedKey === requestKey;

  useEffect(() => {
    if (!isAuthLoaded || authLoadError) return;
    let cancelled = false;

    if (user) {
      const controller = new AbortController();
      void fetchAccountData<UserOrderList>(`/api/orders?page=${page}`, {
        signal: controller.signal,
      })
        .then((data) => {
          if (!cancelled) {
            setDatabaseOrders(data);
          }
        })
        .catch((error: unknown) => {
          if (!cancelled) {
            setDatabaseOrders(null);
            setLoadErrorKey(requestKey);
            setLoadError(
              error instanceof Error
                ? error.message
                : "Your orders could not be loaded.",
            );
          }
        })
        .finally(() => {
          if (!cancelled) setLoadedKey(requestKey);
        });

      return () => {
        cancelled = true;
        controller.abort();
      };
    }

    const timeoutId = window.setTimeout(() => {
      setNotificationError(null);
      try {
        setDemoOrders(getDemoOrders());
      } catch (error) {
        console.error("Unable to load saved ShopEase demo orders.", error);
        setLoadErrorKey(requestKey);
        setLoadError("Saved orders could not be loaded from this browser.");
      }

      try {
        setNotifications(getDemoNotifications());
      } catch (error) {
        console.error("Unable to load ShopEase order notifications.", error);
        setNotificationError(
          "Order notifications could not be loaded from this browser.",
        );
      } finally {
        setLoadedKey(requestKey);
      }
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [authLoadError, isAuthLoaded, page, requestAttempt, requestKey, user]);

  function updateNotifications(action: () => DemoOrderNotification[]) {
    try {
      setNotifications(action());
      setNotificationError(null);
    } catch (error) {
      console.error("Unable to update ShopEase order notifications.", error);
      setNotificationError(
        "Your notification changes could not be saved in this browser.",
      );
    }
  }

  async function retryAuth() {
    setIsRetryingAuth(true);
    try {
      await reload();
    } catch {
      // The auth provider keeps the error visible for the next render.
    } finally {
      setIsRetryingAuth(false);
    }
  }

  if (isAuthLoaded && authLoadError) {
    return (
      <main className="min-h-[60vh] bg-background">
        <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
          <section className="rounded-2xl bg-surface-card p-6 text-center shadow-sm sm:p-10">
            <h1 className="font-display text-2xl font-bold text-foreground">
              Account status unavailable
            </h1>
            <p className="mt-3 text-sm leading-6 text-feedback-danger" role="alert">
              {authLoadError}
            </p>
            <button
              className="mt-5 inline-flex h-10 items-center justify-center rounded-lg border border-border-subtle px-4 text-sm font-semibold text-primary transition hover:bg-primary-fixed/30 disabled:opacity-50"
              disabled={isRetryingAuth}
              onClick={() => void retryAuth()}
              type="button"
            >
              {isRetryingAuth ? "Checking..." : "Try again"}
            </button>
          </section>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-[60vh] bg-background">
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
        <div className="mb-6">
          <p className="text-xs font-bold uppercase tracking-wider text-primary">
            Your account
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-foreground sm:text-3xl">
            My Orders
          </h1>
          <p className="mt-2 text-sm leading-5 text-text-muted">
            {user
              ? "View your order history, current status, and delivery updates."
              : "Guest demo orders and updates are saved only in this browser."}
          </p>
        </div>

        {!isLoaded ? (
          <p aria-busy="true" className="text-sm text-text-muted">
            Loading your orders...
          </p>
        ) : (
          <>
            {user ? (
              <DatabaseOrdersView
                data={loadedKey === requestKey ? databaseOrders : null}
                error={loadErrorKey === requestKey ? loadError : null}
                onPageChange={setPage}
                onRetry={() => setRequestAttempt((attempt) => attempt + 1)}
              />
            ) : (
              <>
                <OrderNotifications
                  notifications={notifications}
                  onMarkAllRead={() =>
                    updateNotifications(markAllDemoNotificationsRead)
                  }
                  onMarkRead={(notificationId) =>
                    updateNotifications(() =>
                      markDemoNotificationRead(notificationId),
                    )
                  }
                />
                {notificationError && (
                  <p
                    className="mb-5 rounded-xl bg-feedback-danger/10 p-3 text-sm text-feedback-danger"
                    role="alert"
                  >
                    {notificationError}
                  </p>
                )}
                {loadErrorKey === requestKey && loadError ? (
                  <p
                    className="rounded-xl bg-feedback-danger/10 p-4 text-sm text-feedback-danger"
                    role="alert"
                  >
                    {loadError}
                  </p>
                ) : demoOrders.length === 0 ? (
                  <section className="rounded-2xl bg-surface-card p-6 text-center shadow-sm sm:p-10">
                    <h2 className="font-display text-xl font-bold text-foreground">
                      No saved orders yet
                    </h2>
                    <p className="mt-2 text-sm leading-5 text-text-muted">
                      Completed demo checkouts will appear here.
                    </p>
                    <Link
                      className="mt-5 inline-flex h-11 items-center justify-center rounded-xl bg-primary-container px-5 text-sm font-semibold text-white transition hover:bg-primary"
                      href="/products"
                    >
                      Browse Products
                    </Link>
                  </section>
                ) : (
                  <section aria-labelledby="order-history-title">
                    <h2
                      className="mb-4 font-display text-xl font-bold text-foreground"
                      id="order-history-title"
                    >
                      Order History
                    </h2>
                    <ul className="space-y-4">
                      {demoOrders.map((order) => {
                        const quantity = order.items.reduce(
                          (total, item) => total + item.quantity,
                          0,
                        );
                        const firstItem = order.items[0];
                        const status = getDemoOrderStatus(order);
                        return (
                          <li
                            className="rounded-2xl bg-surface-card p-4 shadow-sm sm:p-5"
                            key={order.reference}
                          >
                            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border-subtle pb-4">
                              <div>
                                <p className="text-[10px] font-bold uppercase tracking-wider text-text-muted">
                                  Order ID
                                </p>
                                <h3 className="mt-1 break-all font-semibold text-foreground">
                                  #{order.reference}
                                </h3>
                              </div>
                              <span
                                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                  status === "Cancelled"
                                    ? "bg-feedback-danger/10 text-feedback-danger"
                                    : status === "Delivered"
                                      ? "bg-feedback-success/10 text-feedback-success"
                                      : "bg-primary-fixed text-primary"
                                }`}
                              >
                                {status}
                              </span>
                            </div>

                            <div className="flex flex-col gap-4 py-4 sm:flex-row sm:items-center">
                              {firstItem && (
                                <div className="flex min-w-0 flex-1 items-center gap-3">
                                  <div className="relative size-16 shrink-0 overflow-hidden rounded-lg bg-surface-container-low">
                                    <Image
                                      alt={firstItem.imageAlt}
                                      className="object-contain p-1"
                                      fill
                                      sizes="64px"
                                      src={firstItem.image}
                                    />
                                  </div>
                                  <div className="min-w-0">
                                    <p className="line-clamp-2 text-sm font-semibold text-foreground">
                                      {firstItem.name}
                                    </p>
                                    <p className="mt-1 text-xs text-text-muted">
                                      {quantity} item{quantity === 1 ? "" : "s"}
                                      {order.items.length > 1
                                        ? ` · ${order.items.length} products`
                                        : ""}
                                    </p>
                                  </div>
                                </div>
                              )}
                              <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end">
                                <div className="sm:text-right">
                                  <p className="text-xs text-text-muted">
                                    Placed {formatOrderDate(order.placedAt)}
                                  </p>
                                  <p className="mt-1 text-sm font-bold tabular-nums text-foreground">
                                    {formatPrice(order.summary.total)}
                                  </p>
                                </div>
                                <Link
                                  className="inline-flex h-10 items-center justify-center rounded-lg border border-border-subtle px-4 text-sm font-semibold text-primary transition hover:bg-primary-fixed/30"
                                  href={`/orders/${encodeURIComponent(order.reference)}`}
                                >
                                  Track Order
                                </Link>
                              </div>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  </section>
                  )}
              </>
            )}
          </>
        )}
      </div>
    </main>
  );
}
