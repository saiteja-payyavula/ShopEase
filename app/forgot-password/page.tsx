import type { Metadata } from "next";
import { ForgotPasswordPage } from "../components/account/account-auth-pages";

export const metadata: Metadata = {
  title: "Forgot Password | ShopEase",
  description: "Check password reset availability for the ShopEase frontend demo.",
};

export default function ForgotPasswordRoute() {
  return <ForgotPasswordPage />;
}
