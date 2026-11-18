import Link from "next/link";
import type { DemoOrderNotification } from "../../lib/demo-orders";

function formatNotificationDate(value: string) {
  return new Date(value).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function OrderNotifications({
  notifications,
  onMarkRead,
  onMarkAllRead,
}: {
  notifications: DemoOrderNotification[];
  onMarkRead: (notificationId: string) => void;
  onMarkAllRead: () => void;
}) {
  const unreadCount = notifications.filter(
    (notification) => notification.readAt === null,
  ).length;

  return (
    <section
      aria-labelledby="order-notifications-title"
      className="mb-6 rounded-2xl bg-surface-card p-4 shadow-sm sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2
              className="font-display text-lg font-bold text-foreground"
              id="order-notifications-title"
            >
              Order Notifications
            </h2>
            {unreadCount > 0 && (
              <span className="rounded-full bg-primary-fixed px-2.5 py-1 text-xs font-bold text-primary">
                {unreadCount} unread
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-text-muted">
            Updates are saved in this browser. No SMS or messaging service is connected.
          </p>
        </div>
        {unreadCount > 0 && (
          <button
            className="text-sm font-semibold text-primary hover:underline"
            onClick={onMarkAllRead}
            type="button"
          >
            Mark all as read
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <p className="mt-4 rounded-xl bg-surface-container-low p-4 text-sm text-text-muted">
          Status updates for your orders will appear here.
        </p>
      ) : (
        <ul className="mt-4 space-y-2">
          {notifications.map((notification) => {
            const isUnread = notification.readAt === null;
            return (
              <li
                className={`flex flex-col gap-3 rounded-xl border p-3 sm:flex-row sm:items-center sm:justify-between ${
                  isUnread
                    ? "border-primary/20 bg-primary-fixed/20"
                    : "border-border-subtle bg-white"
                }`}
                key={notification.id}
              >
                <div className="flex min-w-0 items-start gap-3">
                  <span
                    aria-label={isUnread ? "Unread" : "Read"}
                    className={`mt-1.5 size-2 shrink-0 rounded-full ${
                      isUnread ? "bg-primary" : "bg-transparent"
                    }`}
                  />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold text-foreground">
                        {notification.title}
                      </p>
                      {!isUnread && (
                        <span className="rounded-full bg-surface-container-low px-2 py-0.5 text-[10px] font-medium text-text-muted">
                          Read
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-sm text-on-surface-variant">
                      {notification.message}
                    </p>
                    <p className="mt-1 text-xs text-text-muted">
                      {formatNotificationDate(notification.createdAt)}
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-3 pl-5 sm:pl-0">
                  <Link
                    className="text-sm font-semibold text-primary hover:underline"
                    href={`/orders/${encodeURIComponent(notification.orderReference)}`}
                  >
                    View order
                  </Link>
                  {isUnread && (
                    <button
                      className="text-sm font-medium text-text-muted hover:text-foreground"
                      onClick={() => onMarkRead(notification.id)}
                      type="button"
                    >
                      Mark read
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
