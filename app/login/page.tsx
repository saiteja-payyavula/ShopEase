import type { Metadata } from "next";
import { LoginPage } from "../components/account/account-auth-pages";

export const metadata: Metadata = {
  title: "Login | ShopEase",
  description: "Sign in to your ShopEase account.",
};

export default function LoginRoute() {
  return <LoginPage />;
}
