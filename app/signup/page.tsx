import type { Metadata } from "next";
import { SignUpPage } from "../components/account/account-auth-pages";

export const metadata: Metadata = {
  title: "Sign Up | ShopEase",
  description: "Create your ShopEase account.",
};

export default function SignUpRoute() {
  return <SignUpPage />;
}
