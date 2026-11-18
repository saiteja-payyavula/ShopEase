import type { Metadata } from "next";
import { CartPage } from "../components/cart/cart-page";

export const metadata: Metadata = {
  title: "Shopping Cart | ShopEase",
  description: "Review your ShopEase cart and delivery total.",
};

export default function ShoppingCartPage() {
  return <CartPage />;
}
