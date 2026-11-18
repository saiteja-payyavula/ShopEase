import type { ShippingMethod } from "../components/cart/cart-summary";

export const DEMO_ORDERS_STORAGE_KEY = "shopease-orders";
export const DEMO_NOTIFICATIONS_STORAGE_KEY = "shopease-order-notifications";

export const ORDER_STATUSES = [
  "Order Placed",
  "Confirmed",
  "Processing",
  "Shipped",
  "Out for Delivery",
  "Delivered",
] as const;

export type DemoOrderStatus =
  | (typeof ORDER_STATUSES)[number]
  | "Cancelled";

export type DemoOrderStatusUpdate = {
  status: DemoOrderStatus;
  changedAt: string;
};

export type DemoOrderNotification = {
  id: string;
  orderReference: string;
  status: DemoOrderStatus;
  title: string;
  message: string;
  createdAt: string;
  readAt: string | null;
};

export type DemoOrderItem = {
  productId: string;
  name: string;
  brand: string;
  image: string;
  imageAlt: string;
  quantity: number;
  selectedColor?: string;
  selectedVariant: string;
  unitPrice: number;
  originalUnitPrice?: number;
};

export type DemoOrder = {
  reference: string;
  placedAt: string;
  estimatedDelivery: string;
  status?: DemoOrderStatus;
  statusHistory?: DemoOrderStatusUpdate[];
  contact: {
    fullName: string;
    email: string;
    phone: string;
  };
  address: {
    addressLine1: string;
    addressLine2: string;
    city: string;
    state: string;
    postalCode: string;
  };
  shippingMethod: ShippingMethod;
  paymentMethod: "cod" | "upi" | "card";
  items: DemoOrderItem[];
  summary: {
    subtotal: number;
    discount: number;
    discountedSubtotal: number;
    shipping: number;
    total: number;
  };
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function isNonNegativeNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0;
}

function isDemoOrderStatus(value: unknown): value is DemoOrderStatus {
  return (
    value === "Cancelled" ||
    ORDER_STATUSES.some((status) => status === value)
  );
}

function isDemoOrderStatusUpdate(
  value: unknown,
): value is DemoOrderStatusUpdate {
  return (
    isRecord(value) &&
    isDemoOrderStatus(value.status) &&
    typeof value.changedAt === "string" &&
    Number.isFinite(Date.parse(value.changedAt))
  );
}

function isDemoOrderNotification(
  value: unknown,
): value is DemoOrderNotification {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.orderReference === "string" &&
    isDemoOrderStatus(value.status) &&
    typeof value.title === "string" &&
    typeof value.message === "string" &&
    typeof value.createdAt === "string" &&
    Number.isFinite(Date.parse(value.createdAt)) &&
    (value.readAt === null ||
      (typeof value.readAt === "string" &&
        Number.isFinite(Date.parse(value.readAt))))
  );
}

function getNotificationCopy(
  orderReference: string,
  status: DemoOrderStatus,
) {
  const isPlaced = status === "Order Placed";
  const isCancelled = status === "Cancelled";
  return {
    title: isPlaced
      ? "Order placed"
      : isCancelled
        ? "Order cancelled"
        : `Order ${status}`,
    message: isPlaced
      ? `Order #${orderReference} has been placed.`
      : isCancelled
        ? `Order #${orderReference} has been cancelled.`
        : `Order #${orderReference} is now ${status.toLowerCase()}.`,
  };
}

function isDemoOrderItem(value: unknown): value is DemoOrderItem {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.productId === "string" &&
    typeof value.name === "string" &&
    typeof value.brand === "string" &&
    typeof value.image === "string" &&
    typeof value.imageAlt === "string" &&
    Number.isInteger(value.quantity) &&
    Number(value.quantity) > 0 &&
    (value.selectedColor === undefined ||
      typeof value.selectedColor === "string") &&
    typeof value.selectedVariant === "string" &&
    isNonNegativeNumber(value.unitPrice) &&
    (value.originalUnitPrice === undefined ||
      isNonNegativeNumber(value.originalUnitPrice))
  );
}

export function isDemoOrder(value: unknown): value is DemoOrder {
  if (!isRecord(value) || !isRecord(value.contact) || !isRecord(value.address)) {
    return false;
  }

  const summary = value.summary;
  return (
    typeof value.reference === "string" &&
    value.reference.length > 0 &&
    typeof value.placedAt === "string" &&
    Number.isFinite(Date.parse(value.placedAt)) &&
    typeof value.estimatedDelivery === "string" &&
    Number.isFinite(Date.parse(value.estimatedDelivery)) &&
    (value.status === undefined || isDemoOrderStatus(value.status)) &&
    (value.statusHistory === undefined ||
      (Array.isArray(value.statusHistory) &&
        value.statusHistory.every(isDemoOrderStatusUpdate))) &&
    typeof value.contact.fullName === "string" &&
    typeof value.contact.email === "string" &&
    typeof value.contact.phone === "string" &&
    typeof value.address.addressLine1 === "string" &&
    typeof value.address.addressLine2 === "string" &&
    typeof value.address.city === "string" &&
    typeof value.address.state === "string" &&
    typeof value.address.postalCode === "string" &&
    (value.shippingMethod === "standard" ||
      value.shippingMethod === "express") &&
    (value.paymentMethod === "cod" ||
      value.paymentMethod === "upi" ||
      value.paymentMethod === "card") &&
    Array.isArray(value.items) &&
    value.items.length > 0 &&
    value.items.every(isDemoOrderItem) &&
    isRecord(summary) &&
    isNonNegativeNumber(summary.subtotal) &&
    isNonNegativeNumber(summary.discount) &&
    isNonNegativeNumber(summary.discountedSubtotal) &&
    isNonNegativeNumber(summary.shipping) &&
    isNonNegativeNumber(summary.total)
  );
}

export function getDemoOrders(): DemoOrder[] {
  const storedOrders = window.localStorage.getItem(DEMO_ORDERS_STORAGE_KEY);
  if (!storedOrders) {
    return [];
  }

  const parsedOrders: unknown = JSON.parse(storedOrders);
  if (!Array.isArray(parsedOrders) || !parsedOrders.every(isDemoOrder)) {
    throw new Error("Saved ShopEase order data has an invalid format.");
  }
  return parsedOrders;
}

export function getDemoOrderStatus(order: DemoOrder): DemoOrderStatus {
  return order.status ?? "Confirmed";
}

export function getDemoOrderStatusHistory(
  order: DemoOrder,
): DemoOrderStatusUpdate[] {
  if (order.statusHistory) {
    return order.statusHistory;
  }

  const history: DemoOrderStatusUpdate[] = [
    { status: "Order Placed", changedAt: order.placedAt },
  ];
  if (getDemoOrderStatus(order) !== "Order Placed") {
    history.push({ status: getDemoOrderStatus(order), changedAt: order.placedAt });
  }
  return history;
}

export function canCancelDemoOrder(order: DemoOrder): boolean {
  const status = getDemoOrderStatus(order);
  return status === "Order Placed" || status === "Confirmed";
}

export function getDemoNotifications(): DemoOrderNotification[] {
  const storedNotifications = window.localStorage.getItem(
    DEMO_NOTIFICATIONS_STORAGE_KEY,
  );
  if (!storedNotifications) {
    return [];
  }

  const parsedNotifications: unknown = JSON.parse(storedNotifications);
  if (
    !Array.isArray(parsedNotifications) ||
    !parsedNotifications.every(isDemoOrderNotification)
  ) {
    throw new Error("Saved ShopEase notification data has an invalid format.");
  }
  return parsedNotifications.map((notification) => ({
    ...notification,
    ...getNotificationCopy(notification.orderReference, notification.status),
  }));
}

function createNotification(
  orderReference: string,
  status: DemoOrderStatus,
): DemoOrderNotification {
  const createdAt = new Date().toISOString();
  return {
    id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
    orderReference,
    status,
    ...getNotificationCopy(orderReference, status),
    createdAt,
    readAt: null,
  };
}

function persistOrderAndNotifications(
  orders: DemoOrder[],
  notifications: DemoOrderNotification[],
) {
  const previousOrders = window.localStorage.getItem(DEMO_ORDERS_STORAGE_KEY);
  const previousNotifications = window.localStorage.getItem(
    DEMO_NOTIFICATIONS_STORAGE_KEY,
  );
  let ordersWritten = false;

  try {
    window.localStorage.setItem(
      DEMO_ORDERS_STORAGE_KEY,
      JSON.stringify(orders),
    );
    ordersWritten = true;
    window.localStorage.setItem(
      DEMO_NOTIFICATIONS_STORAGE_KEY,
      JSON.stringify(notifications),
    );
  } catch (error) {
    if (ordersWritten) {
      try {
        if (previousOrders === null) {
          window.localStorage.removeItem(DEMO_ORDERS_STORAGE_KEY);
        } else {
          window.localStorage.setItem(DEMO_ORDERS_STORAGE_KEY, previousOrders);
        }
      } catch (rollbackError) {
        console.error("Unable to roll back ShopEase order storage.", rollbackError);
      }
    }

    try {
      if (previousNotifications === null) {
        window.localStorage.removeItem(DEMO_NOTIFICATIONS_STORAGE_KEY);
      } else {
        window.localStorage.setItem(
          DEMO_NOTIFICATIONS_STORAGE_KEY,
          previousNotifications,
        );
      }
    } catch (rollbackError) {
      console.error(
        "Unable to roll back ShopEase notification storage.",
        rollbackError,
      );
    }
    throw error;
  }
}

export function saveDemoOrder(order: DemoOrder) {
  const orders = getDemoOrders();
  const isNewOrder = !orders.some(
    (existingOrder) => existingOrder.reference === order.reference,
  );
  const savedOrder: DemoOrder = {
    ...order,
    status: order.status ?? "Order Placed",
    statusHistory:
      order.statusHistory ??
      [{ status: order.status ?? "Order Placed", changedAt: order.placedAt }],
  };
  const nextOrders = [
    savedOrder,
    ...orders.filter((existingOrder) => existingOrder.reference !== order.reference),
  ];
  const notifications = getDemoNotifications();
  persistOrderAndNotifications(
    nextOrders,
    isNewOrder
      ? [createNotification(savedOrder.reference, getDemoOrderStatus(savedOrder)), ...notifications]
      : notifications,
  );
}

function changeDemoOrderStatus(
  reference: string,
  status: DemoOrderStatus,
): DemoOrder {
  const orders = getDemoOrders();
  const orderIndex = orders.findIndex((order) => order.reference === reference);
  if (orderIndex === -1) {
    throw new Error(`ShopEase order "${reference}" could not be found.`);
  }

  const order = orders[orderIndex];
  if (getDemoOrderStatus(order) === status) {
    return order;
  }

  const changedAt = new Date().toISOString();
  const updatedOrder: DemoOrder = {
    ...order,
    status,
    statusHistory: [
      ...getDemoOrderStatusHistory(order),
      { status, changedAt },
    ],
  };
  const nextOrders = [...orders];
  nextOrders[orderIndex] = updatedOrder;
  persistOrderAndNotifications(nextOrders, [
    createNotification(reference, status),
    ...getDemoNotifications(),
  ]);
  return updatedOrder;
}

export function updateDemoOrderStatus(
  reference: string,
  status: DemoOrderStatus,
): DemoOrder {
  const order = getDemoOrders().find((item) => item.reference === reference);
  if (!order) {
    throw new Error(`ShopEase order "${reference}" could not be found.`);
  }
  if (getDemoOrderStatus(order) === "Cancelled" && status !== "Cancelled") {
    throw new Error("A cancelled demo order cannot be reopened.");
  }
  if (status === "Cancelled") {
    return cancelDemoOrder(reference);
  }
  return changeDemoOrderStatus(reference, status);
}

export function advanceDemoOrderStatus(reference: string): DemoOrder {
  const order = getDemoOrders().find((item) => item.reference === reference);
  if (!order) {
    throw new Error(`ShopEase order "${reference}" could not be found.`);
  }
  const currentStatus = getDemoOrderStatus(order);
  const currentIndex = ORDER_STATUSES.findIndex(
    (status) => status === currentStatus,
  );
  if (
    currentStatus === "Cancelled" ||
    currentIndex < 0 ||
    currentIndex === ORDER_STATUSES.length - 1
  ) {
    throw new Error("This order has no further demo tracking updates.");
  }
  return changeDemoOrderStatus(reference, ORDER_STATUSES[currentIndex + 1]);
}

export function cancelDemoOrder(reference: string): DemoOrder {
  const order = getDemoOrders().find((item) => item.reference === reference);
  if (!order) {
    throw new Error(`ShopEase order "${reference}" could not be found.`);
  }
  if (!canCancelDemoOrder(order)) {
    throw new Error("This order can no longer be cancelled.");
  }
  return changeDemoOrderStatus(reference, "Cancelled");
}

export function markDemoNotificationRead(
  notificationId: string,
): DemoOrderNotification[] {
  const notifications = getDemoNotifications();
  const readAt = new Date().toISOString();
  const updatedNotifications = notifications.map((notification) =>
    notification.id === notificationId && notification.readAt === null
      ? { ...notification, readAt }
      : notification,
  );
  window.localStorage.setItem(
    DEMO_NOTIFICATIONS_STORAGE_KEY,
    JSON.stringify(updatedNotifications),
  );
  return updatedNotifications;
}

export function markAllDemoNotificationsRead(): DemoOrderNotification[] {
  const readAt = new Date().toISOString();
  const updatedNotifications = getDemoNotifications().map((notification) =>
    notification.readAt === null ? { ...notification, readAt } : notification,
  );
  window.localStorage.setItem(
    DEMO_NOTIFICATIONS_STORAGE_KEY,
    JSON.stringify(updatedNotifications),
  );
  return updatedNotifications;
}
