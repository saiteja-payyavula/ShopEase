"use client";

import {
  getDemoOrderStatus,
  getDemoOrderStatusHistory,
  ORDER_STATUSES,
  type DemoOrder,
} from "../../lib/demo-orders";
import {
  ORDER_STATUS_LABELS,
  ORDER_STATUS_STEPS,
  type UserOrder,
} from "../../lib/orders-client";

function formatTimelineDate(value: string) {
  return new Date(value).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function OrderStatusTimeline({ order }: { order: DemoOrder }) {
  const status = getDemoOrderStatus(order);
  const history = getDemoOrderStatusHistory(order);
  const currentIndex =
    status === "Cancelled"
      ? -1
      : ORDER_STATUSES.findIndex((item) => item === status);
  const lastCompletedIndex =
    status === "Cancelled"
      ? Math.max(
          ...history
            .filter(
              (item) =>
                item.status !== "Cancelled" &&
                ORDER_STATUSES.some((stage) => stage === item.status),
            )
            .map((item) =>
              ORDER_STATUSES.findIndex((stage) => stage === item.status),
            ),
          -1,
        )
      : currentIndex - 1;

  return (
    <section
      aria-label="Order tracking timeline"
      className="rounded-2xl bg-surface-card p-4 shadow-sm sm:p-6"
    >
      <div className="mb-5">
        <h2 className="font-display text-lg font-bold text-foreground">
          Tracking Timeline
        </h2>
        <p className="mt-1 text-sm text-text-muted">
          Order #{order.reference} · Estimated delivery{" "}
          {new Date(order.estimatedDelivery).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
          })}
        </p>
      </div>

      {status === "Cancelled" && (
        <p
          className="mb-4 rounded-xl bg-feedback-danger/10 p-3 text-sm font-medium text-feedback-danger"
          role="status"
        >
          This order was cancelled.
        </p>
      )}

      <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {ORDER_STATUSES.map((stage, index) => {
          const event = [...history]
            .reverse()
            .find((item) => item.status === stage);
          const isComplete = index <= lastCompletedIndex;
          const isCurrent = status !== "Cancelled" && index === currentIndex;
          const description = event
            ? formatTimelineDate(event.changedAt)
            : stage === "Delivered"
              ? `Estimated ${new Date(order.estimatedDelivery).toLocaleDateString(
                  "en-IN",
                  { day: "numeric", month: "short", year: "numeric" },
                )}`
              : "Awaiting this step";

          return (
            <li
              aria-current={isCurrent ? "step" : undefined}
              className={`flex min-w-0 items-center gap-3 rounded-xl p-3 ${
                isCurrent ? "bg-primary-fixed/40" : "bg-surface-container-low"
              }`}
              key={stage}
            >
              <span
                className={`grid size-10 shrink-0 place-items-center rounded-full text-sm font-bold ${
                  isComplete
                    ? "bg-feedback-success text-white"
                    : isCurrent
                      ? "bg-primary text-white"
                      : "bg-surface-container-high text-text-muted"
                }`}
              >
                {isComplete ? "✓" : index + 1}
              </span>
              <span className="min-w-0">
                <span
                  className={`block text-sm font-semibold ${
                    isCurrent ? "text-primary" : "text-foreground"
                  }`}
                >
                  {stage}
                </span>
                <span className="mt-0.5 block text-xs text-text-muted">
                  {description}
                </span>
              </span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

export function DatabaseOrderStatusTimeline({
  order,
}: {
  order: UserOrder;
}) {
  const history = order.statusHistory;
  const cancellation = [...history]
    .reverse()
    .find((item) => item.status === "CANCELLED");
  const currentIndex = ORDER_STATUS_STEPS.indexOf(order.status);
  const lastCompletedIndex =
    order.status === "CANCELLED"
      ? Math.max(
          ...history
            .filter(
              (item) =>
                item.status !== "CANCELLED" &&
                ORDER_STATUS_STEPS.includes(item.status),
            )
            .map((item) => ORDER_STATUS_STEPS.indexOf(item.status)),
          -1,
        )
      : currentIndex - 1;

  return (
    <section
      aria-label="Order tracking timeline"
      className="rounded-2xl bg-surface-card p-4 shadow-sm sm:p-6"
    >
      <div className="mb-5">
        <h2 className="font-display text-lg font-bold text-foreground">
          Tracking Timeline
        </h2>
        <p className="mt-1 text-sm text-text-muted">
          Order #{order.reference} · Estimated delivery{" "}
          {order.estimatedDelivery
            ? new Date(order.estimatedDelivery).toLocaleDateString("en-IN", {
                day: "numeric",
                month: "short",
                year: "numeric",
              })
            : "to be confirmed"}
        </p>
      </div>

      {order.status === "CANCELLED" && (
        <p
          className="mb-4 rounded-xl bg-feedback-danger/10 p-3 text-sm font-medium text-feedback-danger"
          role="status"
        >
          This order was cancelled
          {cancellation
            ? ` on ${formatTimelineDate(cancellation.changedAt)}`
            : ""}
          .
        </p>
      )}

      <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {ORDER_STATUS_STEPS.map((stage, index) => {
          const event = [...history]
            .reverse()
            .find((item) => item.status === stage);
          const isComplete = index <= lastCompletedIndex;
          const isCurrent = order.status !== "CANCELLED" && index === currentIndex;
          const description = event
            ? formatTimelineDate(event.changedAt)
            : stage === "DELIVERED" && order.estimatedDelivery
              ? `Estimated ${new Date(
                  order.estimatedDelivery,
                ).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}`
              : "Awaiting this step";

          return (
            <li
              aria-current={isCurrent ? "step" : undefined}
              className={`flex min-w-0 items-center gap-3 rounded-xl p-3 ${
                isCurrent ? "bg-primary-fixed/40" : "bg-surface-container-low"
              }`}
              key={stage}
            >
              <span
                className={`grid size-10 shrink-0 place-items-center rounded-full text-sm font-bold ${
                  isComplete
                    ? "bg-feedback-success text-white"
                    : isCurrent
                      ? "bg-primary text-white"
                      : "bg-surface-container-high text-text-muted"
                }`}
              >
                {isComplete ? "✓" : index + 1}
              </span>
              <span className="min-w-0">
                <span
                  className={`block text-sm font-semibold ${
                    isCurrent ? "text-primary" : "text-foreground"
                  }`}
                >
                  {ORDER_STATUS_LABELS[stage]}
                </span>
                <span className="mt-0.5 block text-xs text-text-muted">
                  {description}
                </span>
              </span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
