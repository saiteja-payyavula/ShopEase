import type { Metadata } from "next";
import { CheckoutPage } from "../components/checkout/checkout-page";

export const metadata: Metadata = {
  title: "Checkout | ShopEase",
  description: "Complete your ShopEase order with our secure demo checkout.",
};

export default function CheckoutRoute() {
  return <CheckoutPage />;
}
