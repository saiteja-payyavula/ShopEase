import type { Metadata } from "next";
import { SavedAddressesPage } from "../../components/account/account-profile-pages";

export const metadata: Metadata = {
  title: "Saved Addresses | ShopEase",
  description: "Manage delivery addresses saved to your ShopEase account.",
};

export default function SavedAddressesRoute() {
  return <SavedAddressesPage />;
}
