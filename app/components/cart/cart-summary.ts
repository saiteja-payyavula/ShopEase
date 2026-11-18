import type { CartLineItem } from "./cart-provider";

export const FREE_SHIPPING_THRESHOLD = 999;
export const STANDARD_SHIPPING_FEE = 79;
export const EXPRESS_SHIPPING_FEE = 149;

export type ShippingMethod = "standard" | "express";

export function calculateCartSummary(
  items: CartLineItem[],
  shippingMethod: ShippingMethod = "standard",
) {
  const activeItems = items.filter((item) => !item.savedForLater);
  const subtotal = activeItems.reduce(
    (amount, item) =>
      amount + (item.originalUnitPrice ?? item.unitPrice) * item.quantity,
    0,
  );
  const discount = activeItems.reduce((amount, item) => {
    const originalUnitPrice = item.originalUnitPrice ?? item.unitPrice;
    return (
      amount +
      Math.max(0, originalUnitPrice - item.unitPrice) * item.quantity
    );
  }, 0);
  const discountedSubtotal = subtotal - discount;
  const shipping =
    activeItems.length === 0
      ? 0
      : shippingMethod === "express"
        ? EXPRESS_SHIPPING_FEE
        : discountedSubtotal >= FREE_SHIPPING_THRESHOLD
          ? 0
          : STANDARD_SHIPPING_FEE;

  return {
    subtotal,
    discount,
    discountedSubtotal,
    shipping,
    total: discountedSubtotal + shipping,
  };
}
