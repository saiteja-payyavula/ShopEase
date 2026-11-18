"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import type { ReactNode } from "react";
import { useAuth } from "../account/auth-provider";

const adminNavigation = [
  { href: "/admin", label: "Overview", code: "OV" },
  { href: "/admin/products", label: "Products", code: "PR" },
  { href: "/admin/orders", label: "Orders", code: "OR" },
  { href: "/admin/customers", label: "Customers", code: "CU" },
  { href: "/admin/inventory", label: "Inventory", code: "IN" },
];

function isActivePath(pathname: string, href: string) {
  return href === "/admin"
    ? pathname === href
    : pathname === href || pathname.startsWith(`${href}/`);
}

function AdminNavigation({ mobile = false }: { mobile?: boolean }) {
  const pathname = usePathname() ?? "/admin";

  return (
    <nav aria-label="Admin dashboard" className={mobile ? "flex gap-2" : "space-y-1"}>
      {adminNavigation.map((item) => {
        const active = isActivePath(pathname, item.href);
        return (
          <Link
            aria-current={active ? "page" : undefined}
            className={`flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
              mobile ? "" : "w-full"
            } ${
              active
                ? "bg-primary-fixed text-primary"
                : "text-text-muted hover:bg-surface-container-low hover:text-foreground"
            }`}
            href={item.href}
            key={item.href}
          >
            <span
              aria-hidden="true"
              className={`grid size-7 place-items-center rounded-lg text-[9px] font-bold ${
                active ? "bg-white/80" : "bg-surface-container"
              }`}
            >
              {item.code}
            </span>
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function AdminShell({ children }: { children: ReactNode }) {
  const { user, isLoaded, loadError, reload } = useAuth();
  const [isRetrying, setIsRetrying] = useState(false);

  if (!isLoaded) {
    return (
      <main
        aria-busy="true"
        className="grid min-h-screen place-items-center bg-background px-4 text-sm text-text-muted"
      >
        Verifying administrator access...
      </main>
    );
  }

  if (loadError) {
    return (
      <main className="grid min-h-screen place-items-center bg-background px-4">
        <section className="w-full max-w-md rounded-2xl bg-surface-card p-6 text-center shadow-sm">
          <h1 className="font-display text-xl font-bold text-foreground">
            Admin access could not be verified
          </h1>
          <p className="mt-3 text-sm text-feedback-danger" role="alert">
            {loadError}
          </p>
          <button
            className="mt-5 rounded-xl bg-primary-container px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
            disabled={isRetrying}
            onClick={() => {
              setIsRetrying(true);
              void reload()
                .catch(() => undefined)
                .finally(() => setIsRetrying(false));
            }}
            type="button"
          >
            {isRetrying ? "Checking..." : "Try again"}
          </button>
        </section>
      </main>
    );
  }

  if (!user || user.role !== "ADMIN") {
    return (
      <main className="grid min-h-screen place-items-center bg-background px-4">
        <section className="w-full max-w-md rounded-2xl bg-surface-card p-6 text-center shadow-sm">
          <h1 className="font-display text-xl font-bold text-foreground">
            Administrator access required
          </h1>
          <p className="mt-3 text-sm text-text-muted">
            Sign in with an administrator account to open store operations.
          </p>
          <Link
            className="mt-5 inline-flex rounded-xl bg-primary-container px-4 py-2 text-sm font-semibold text-white"
            href="/login"
          >
            Sign in
          </Link>
        </section>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-background" data-admin-shell>
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-border-subtle bg-surface-card px-4 py-6 lg:flex">
        <Link className="flex items-center gap-3 px-2" href="/admin">
          <span className="grid size-10 place-items-center rounded-xl bg-primary-container font-display text-lg font-bold text-white">
            S
          </span>
          <span>
            <span className="block font-display text-base font-bold text-foreground">
              ShopEase
            </span>
            <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-text-muted">
              Administrator
            </span>
          </span>
        </Link>

        <p className="mb-3 mt-10 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-text-muted">
          Workspace
        </p>
        <AdminNavigation />

        <div className="mt-auto rounded-2xl bg-surface-container-low p-4">
          <p className="text-sm font-semibold text-foreground">
            Admin workspace
          </p>
          <p className="mt-1 text-xs leading-5 text-text-muted">
            Catalog, inventory, and order changes are saved to the database.
          </p>
          <Link
            className="mt-3 inline-flex text-xs font-semibold text-primary hover:underline"
            href="/"
          >
            Visit storefront →
          </Link>
        </div>
      </aside>

      <div className="min-h-screen lg:pl-64">
        <header className="sticky top-0 z-20 border-b border-border-subtle bg-surface-card/95 backdrop-blur">
          <div className="flex min-h-16 items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
            <div className="min-w-0">
              <p className="font-display text-sm font-bold text-foreground">
                ShopEase Admin
              </p>
              <p className="hidden text-xs text-text-muted sm:block">
                Store operations
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Link
                className="inline-flex min-h-10 items-center rounded-xl border border-border-subtle px-3 text-xs font-semibold text-foreground transition hover:bg-surface-container-low sm:px-4 sm:text-sm"
                href="/"
              >
                View store
              </Link>
            </div>
          </div>
          <div className="overflow-x-auto border-t border-border-subtle px-3 py-2 lg:hidden">
            <AdminNavigation mobile />
          </div>
        </header>
        <main className="mx-auto w-full max-w-[1500px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
