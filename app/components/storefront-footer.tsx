import Link from "next/link";
import { StorefrontIcon } from "./storefront-icons";
import { StorefrontLogo } from "./storefront-logo";

const footerLinks = {
  quick: [
    { id: "home", label: "Home", href: "/" },
    { id: "products", label: "Products", href: "/products" },
    { id: "categories", label: "Categories", href: "/products" },
    { id: "my-orders", label: "My Orders", href: "/orders" },
  ],
  support: [
    { id: "help-center", label: "Help Center", href: "/help" },
    { id: "track-order", label: "Track Order", href: "/orders" },
    { id: "contact-us", label: "Contact Us", href: "/contact" },
  ],
};

export function StorefrontFooter() {
  return (
    <footer className="bg-surface-card border-t border-border-subtle" data-storefront-chrome>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-2">
            <StorefrontLogo />
            <p className="mt-3 max-w-xs text-sm leading-5 text-text-muted">
              Your premier destination for frictionless online commerce.
            </p>
            <div className="mt-4 flex flex-wrap gap-4 text-xs text-on-surface-variant">
              <a
                className="flex items-center gap-1.5 transition-colors hover:text-primary"
                href="mailto:support@shopease.com"
              >
                <StorefrontIcon className="size-4 text-primary" name="mail" />
                support@shopease.com
              </a>
            </div>
          </div>

          <nav aria-label="Quick links">
            <h2 className="font-display text-sm font-semibold text-foreground">
              Quick Links
            </h2>
            <ul className="mt-3 space-y-2">
              {footerLinks.quick.map((link) => (
                <li key={link.id}>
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
          </nav>

          <nav aria-label="Customer support">
            <h2 className="font-display text-sm font-semibold text-foreground">
              Customer Support
            </h2>
            <ul className="mt-3 space-y-2">
              {footerLinks.support.map((link) => (
                <li key={link.id}>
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
          </nav>

          <div>
            <h2 className="font-display text-sm font-semibold text-foreground">
              Newsletter
            </h2>
            <p className="mt-2 text-xs text-text-muted">
              Subscribe for exclusive offers and updates.
            </p>
            <form className="mt-3 flex gap-2" action="/newsletter" method="POST">
              <label className="sr-only" htmlFor="footer-email">
                Email address
              </label>
              <input
                className="flex-1 min-w-0 rounded-lg border border-border-subtle bg-surface-container-low px-3 py-2 text-xs text-foreground outline-none placeholder:text-text-muted focus:border-primary"
                id="footer-email"
                placeholder="Email address"
                type="email"
                required
              />
              <button
                className="shrink-0 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-2"
                type="submit"
              >
                Subscribe
              </button>
            </form>
          </div>
        </div>

        <div className="mt-8 border-t border-border-subtle pt-4">
          <p className="text-center text-xs text-text-muted sm:text-left">
            &copy; 2026 ShopEase. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}