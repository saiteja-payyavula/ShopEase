import Link from "next/link";
import { formatPrice } from "../lib/format-price";
import { AccountHeaderLink } from "./account/account-header-link";
import { CartCount } from "./cart/cart-count";
import { StorefrontIcon } from "./storefront-icons";
import { StorefrontLogo } from "./storefront-logo";
import {
  CatalogCategoryNavigation,
  CatalogCategorySelect,
} from "./catalog-category-controls";

function SearchBar() {
  return (
    <form
      action="/products"
      className="flex h-11 min-w-0 items-center overflow-hidden rounded-xl bg-surface-container-low ring-1 ring-transparent transition focus-within:ring-focus-ring"
      role="search"
    >
      <label className="sr-only" htmlFor="store-search">
        Search products, brands, and more
      </label>
      <CatalogCategorySelect />
      <input
        className="h-full min-w-0 flex-1 bg-transparent px-4 text-sm text-foreground outline-none placeholder:text-text-muted"
        id="store-search"
        name="q"
        placeholder="Search products, brands and more..."
        type="search"
      />
      <button
        aria-label="Search"
        className="flex h-full w-12 shrink-0 items-center justify-center bg-primary-container text-white transition-colors hover:bg-primary"
        type="submit"
      >
        <StorefrontIcon className="size-5" name="search" />
      </button>
    </form>
  );
}

function HeaderActions() {
  return (
    <div className="flex shrink-0 items-center gap-1 sm:gap-3">
      <Link
        className="hidden items-center gap-2 rounded-lg px-2 py-2 text-sm text-on-surface-variant transition-colors hover:bg-surface-container-low hover:text-foreground xl:flex"
        href="/help"
        prefetch={false}
      >
        <StorefrontIcon className="size-5" name="headset" />
        <span>Help</span>
      </Link>
      <Link
        aria-label="Wishlist"
        className="flex size-10 items-center justify-center rounded-lg text-on-surface-variant transition-colors hover:bg-surface-container-low hover:text-primary"
        href="/wishlist"
        prefetch={false}
      >
        <StorefrontIcon className="size-5" name="heart" />
      </Link>
      <Link
        aria-label="Shopping cart"
        className="relative flex size-10 items-center justify-center rounded-lg text-on-surface-variant transition-colors hover:bg-surface-container-low hover:text-primary sm:w-auto sm:gap-2 sm:px-2"
        href="/cart"
        prefetch={false}
      >
        <span className="relative">
          <StorefrontIcon className="size-5" name="shopping-bag" />
          <CartCount />
        </span>
        <span className="hidden text-left sm:block">
          <span className="block text-[10px] font-bold uppercase leading-tight tracking-wider text-text-muted">
            Cart
          </span>
          <span className="block text-xs font-semibold text-foreground">
            View cart
          </span>
        </span>
      </Link>
      <AccountHeaderLink />
    </div>
  );
}

export function StorefrontHeader() {
  return (
    <header className="sticky top-0 z-50 bg-surface-card shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
      <div className="bg-surface-container-high text-on-surface-variant">
        <div className="mx-auto flex h-8 max-w-7xl items-center justify-between px-4 text-[11px] sm:px-6 lg:px-8">
          <div className="flex items-center gap-5">
            <span className="inline-flex items-center gap-1.5">
              <StorefrontIcon className="size-4 text-primary" name="truck" />
              Free shipping on orders over {formatPrice(999)}
            </span>
            <span className="hidden items-center gap-1.5 border-l border-outline-variant pl-5 sm:inline-flex">
              <StorefrontIcon className="size-4 text-primary" name="headset" />
              24/7 Support
            </span>
          </div>
          <Link
            className="hidden items-center gap-1.5 transition-colors hover:text-primary sm:inline-flex"
            href="/orders"
            prefetch={false}
          >
            Track Order
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex min-h-16 items-center justify-between gap-3 py-3 md:gap-6">
          <StorefrontLogo />
          <div className="hidden min-w-0 max-w-2xl flex-1 md:block">
            <SearchBar />
          </div>
          <HeaderActions />
        </div>
        <div className="pb-3 md:hidden">
          <SearchBar />
        </div>
      </div>

      <CatalogCategoryNavigation />
    </header>
  );
}
