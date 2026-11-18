import type { Metadata } from "next";
import { EditProfilePage } from "../../components/account/account-profile-pages";

export const metadata: Metadata = {
  title: "Edit Profile | ShopEase",
  description: "Update your ShopEase account profile.",
};

export default function EditAccountRoute() {
  return <EditProfilePage />;
}
