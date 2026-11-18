import Link from "next/link";
import { StorefrontIcon } from "./storefront-icons";
import { StorefrontLogo } from "./storefront-logo";

const footerGroups = [
  {
    title: "Quick Links",
    links: [
      { label: "About Us", href: "/about" },
      { label: "Careers", href: "/careers" },
      { label: "Store Locator", href: "/stores" },
      { label: "Press & Media", href: "/press" },
      { label: "Admin Dashboard (Demo)", href: "/admin" },
    ],
  },
  {
    title: "Customer Care",
    links: [
      { label: "Help Center", href: "/help" },
      { label: "Order Tracking", href: "/orders" },
      { label: "Shipping & Delivery", href: "/shipping" },
      { label: "Returns & Refunds", href: "/returns" },
      { label: "Contact Support", href: "/contact" },
    ],
  },
  {
    title: "Your Account",
    links: [
      { label: "My Profile", href: "/account" },
      { label: "Saved Addresses", href: "/account/addresses" },
      { label: "My Orders", href: "/orders" },
    ],
  },
];

export function StorefrontFooter() {
  return (
    <footer className="border-t border-border-subtle bg-surface-card">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-5 lg:gap-10 lg:px-8">
        <div>
          <StorefrontLogo />
          <p className="mt-4 max-w-xs text-sm leading-6 text-text-muted">
            Your premier destination for frictionless online commerce.
            Discover curated collections, verified quality, and delivery
            right to your door.
          </p>
          <div className="mt-5 space-y-2 text-xs text-on-surface-variant">
            <a
              className="flex items-center gap-2 transition-colors hover:text-primary"
              href="mailto:support@shopease.com"
            >
              <StorefrontIcon className="size-4 text-primary" name="mail" />
              support@shopease.com
            </a>
            <a
              className="flex items-center gap-2 transition-colors hover:text-primary"
              href="tel:+18004567890"
            >
              <StorefrontIcon className="size-4 text-primary" name="phone" />
              +1 (800) 456-7890
            </a>
          </div>
        </div>

        {footerGroups.map((group) => (
          <div key={group.title}>
            <h2 className="font-display text-sm font-semibold text-foreground">
              {group.title}
            </h2>
            <ul className="mt-4 space-y-3">
              {group.links.map((link) => (
                <li key={link.href}>
                  <Link
                    className="text-sm text-text-muted transition-colors hover:text-primary"
                    href={link.href}
                    prefetch={false}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}

        <div>
          <h2 className="font-display text-sm font-semibold text-foreground">
            Payment &amp; Security
          </h2>
          <p className="mt-4 text-sm leading-6 text-text-muted">
            Shop with confidence. Your payment details are protected at every
            step.
          </p>
          <div
            aria-label="Accepted payment methods"
            className="mt-4 flex flex-wrap gap-2"
          >
            {["Visa", "Mastercard", "Stripe", "Razorpay", "COD"].map(
              (method) => (
                <span
                  className="rounded bg-surface-container px-2 py-1 text-[9px] font-bold uppercase tracking-wide text-on-surface-variant"
                  key={method}
                >
                  {method}
                </span>
              ),
            )}
          </div>
          <label
            className="mt-5 block text-xs font-medium text-on-surface-variant"
            htmlFor="footer-email"
          >
            Stay updated
          </label>
          <div className="mt-2 flex">
            <input
              className="min-w-0 flex-1 rounded-l-lg border border-border-subtle bg-surface-container-low px-3 py-2 text-xs text-foreground outline-none placeholder:text-text-muted focus:border-primary"
              id="footer-email"
              placeholder="Your email address"
              type="email"
            />
            <button
              className="rounded-r-lg bg-primary-container px-3 text-xs font-semibold text-white transition-colors hover:bg-primary"
              type="button"
            >
              Subscribe
            </button>
          </div>
        </div>
      </div>

      <div className="border-t border-border-subtle">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-4 text-xs text-text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>© 2026 ShopEase Inc. All rights reserved.</p>
          <nav aria-label="Legal">
            <ul className="flex flex-wrap gap-x-5 gap-y-2">
              <li>
                <Link
                  className="hover:text-primary"
                  href="/privacy"
                  prefetch={false}
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link
                  className="hover:text-primary"
                  href="/terms"
                  prefetch={false}
                >
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link
                  className="hover:text-primary"
                  href="/cookies"
                  prefetch={false}
                >
                  Cookie Settings
                </Link>
              </li>
            </ul>
          </nav>
        </div>
      </div>
    </footer>
  );
}
