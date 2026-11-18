import type { Metadata } from "next";
import { OrdersPage } from "../components/orders/orders-page";

export const metadata: Metadata = {
  title: "My Orders | ShopEase",
  description: "Review your ShopEase order history and delivery updates.",
};

export default function OrdersRoute() {
  return <OrdersPage />;
}
