import type { Metadata } from "next";
import { WishlistPage } from "../components/wishlist/wishlist-page";

export const metadata: Metadata = {
  title: "My Wishlist | ShopEase",
  description: "View and manage your saved ShopEase products.",
};

export default function WishlistRoute() {
  return <WishlistPage />;
}
