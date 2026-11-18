import { Suspense, type ReactNode } from "react";
import type { Metadata } from "next";
import { AdminShell } from "../components/admin/admin-shell";

export const metadata: Metadata = {
  title: {
    default: "Admin Dashboard | ShopEase",
    template: "%s | ShopEase Admin",
  },
};

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<main aria-busy="true" className="min-h-screen bg-background" />}>
      <AdminShell>{children}</AdminShell>
    </Suspense>
  );
}
