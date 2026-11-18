import type { Metadata } from "next";
import { AccountProfilePage } from "../components/account/account-profile-pages";

export const metadata: Metadata = {
  title: "My Profile | ShopEase",
  description: "Manage your ShopEase account profile and delivery addresses.",
};

export default function AccountRoute() {
  return <AccountProfilePage />;
}
