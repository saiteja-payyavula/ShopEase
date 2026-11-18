export type UserOrderStatus =
  | "ORDER_PLACED"
  | "CONFIRMED"
  | "PROCESSING"
  | "SHIPPED"
  | "OUT_FOR_DELIVERY"
  | "DELIVERED"
  | "CANCELLED";

export const ORDER_STATUS_LABELS: Record<UserOrderStatus, string> = {
  ORDER_PLACED: "Order Placed",
  CONFIRMED: "Confirmed",
  PROCESSING: "Processing",
  SHIPPED: "Shipped",
  OUT_FOR_DELIVERY: "Out for Delivery",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
};

export const ORDER_STATUS_STEPS: UserOrderStatus[] = [
  "ORDER_PLACED",
  "CONFIRMED",
  "PROCESSING",
  "SHIPPED",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
];

export type UserOrder = {
  id: string;
  reference: string;
  status: UserOrderStatus;
  customer: {
    name: string;
    email: string;
    phone: string;
  };
  shippingAddress: {
    addressLine1: string;
    addressLine2: string | null;
    city: string;
    state: string;
    postalCode: string;
    country: string;
  };
  shippingMethod: "STANDARD" | "EXPRESS";
  currency: string;
  summary: {
    subtotal: number;
    discount: number;
    discountedSubtotal: number;
    shipping: number;
    total: number;
  };
  items: {
    id: string;
    productId: string | null;
    name: string;
    brand: string;
    image: string;
    imageAlt: string;
    quantity: number;
    selectedColor: string | null;
    selectedVariant: string;
    unitPrice: number;
    originalUnitPrice: number | null;
  }[];
  payments: {
    id: string;
    method: "COD" | "UPI" | "CARD";
    status:
      | "PENDING"
      | "AUTHORIZED"
      | "CAPTURED"
      | "FAILED"
      | "REFUNDED"
      | "COD_DUE";
    amount: number;
    currency: string;
    paidAt: string | null;
    createdAt: string;
  }[];
  statusHistory: { status: UserOrderStatus; changedAt: string }[];
  placedAt: string;
  estimatedDelivery: string | null;
  createdAt: string;
  updatedAt: string;
};

export type UserOrderList = {
  items: UserOrder[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
};
