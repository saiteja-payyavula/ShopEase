import type { Metadata } from "next";
import { OrderSuccessPage } from "../components/orders/order-success-page";

export const metadata: Metadata = {
  title: "Order Placed | ShopEase",
  description: "View your ShopEase order confirmation and delivery details.",
};

export default function OrderSuccessRoute() {
  return <OrderSuccessPage />;
}
