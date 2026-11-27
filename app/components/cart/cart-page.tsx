"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo } from "react";
import { catalogProducts } from "../products/product-data";
import { formatPrice } from "../../lib/format-price";
import { StorefrontIcon } from "../storefront-icons";
import {
  useCart,
  type CartLineItem,
  type CartProductSnapshot,
} from "./cart-provider";
import {
  calculateCartSummary,
  FREE_SHIPPING_THRESHOLD,
} from "./cart-summary";

type CartEntry = {
  item: CartLineItem;
  product: CartProductSnapshot & { id: string };
};

function getProduct(item: CartLineItem) {
  if (item.productSnapshot) {
    return { ...item.productSnapshot, id: item.productId };
  }
  const product = catalogProducts.find((entry) => entry.id === item.productId);
  if (!product) {
    throw new Error(`Cart item references unknown product "${item.productId}".`);
  }
  return product;
}

function CartItemCard({
  entry,
  onQuantityChange,
  onRemove,
  onSaveForLater,
  priority,
}: {
  entry: CartEntry;
  onQuantityChange: (itemId: string, quantity: number) => void;
  onRemove: (itemId: string) => void;
  onSaveForLater: (itemId: string) => void;
  priority: boolean;
}) {
  const { item, product } = entry;
  const hasDiscount =
    item.originalUnitPrice !== undefined &&
    item.originalUnitPrice > item.unitPrice;

  return (
    <article className="grid grid-cols-[84px_minmax(0,1fr)] gap-3 rounded-2xl bg-surface-card p-3 shadow-sm sm:grid-cols-[128px_minmax(0,1fr)] sm:gap-5 sm:p-4">
      <Link
        aria-label={`View ${product.name}`}
        className="relative aspect-square overflow-hidden rounded-xl bg-surface-container-low"
        href={`/products/${product.id}`}
      >
        <Image
          alt={product.imageAlt}
          className="object-contain p-2"
          fill
          loading={priority ? "eager" : "lazy"}
          unoptimized
          sizes="(max-width: 639px) 84px, 128px"
          src={product.image}
        />
      </Link>

      <div className="flex min-w-0 flex-col">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:gap-4">
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-wider text-primary">
              {product.brand} · {product.category}
            </p>
            <h2 className="mt-1 text-sm font-semibold leading-5 text-foreground sm:text-base">
              <Link className="hover:text-primary" href={`/products/${product.id}`}>
                {product.name}
              </Link>
            </h2>
            <p className="mt-1 text-xs leading-5 text-text-muted">
              {item.selectedColor && <>Color: {item.selectedColor} · </>}
              Variant: {item.selectedVariant}
            </p>
          </div>

          <div className="shrink-0 sm:text-right">
            <p className="text-base font-bold tabular-nums text-foreground">
              {formatPrice(item.unitPrice)}
            </p>
            {hasDiscount && item.originalUnitPrice !== undefined && (
              <p className="text-xs tabular-nums text-text-muted line-through">
                {formatPrice(item.originalUnitPrice)}
              </p>
            )}
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle pt-3">
          <div
            aria-label={`Quantity for ${product.name}`}
            className="flex h-9 items-center rounded-lg bg-surface-container-low p-0.5"
          >
            <button
              aria-label={`Decrease quantity for ${product.name}`}
              className="grid size-8 place-items-center rounded-md text-lg text-foreground transition hover:bg-surface-card disabled:cursor-not-allowed disabled:opacity-40"
              disabled={item.quantity <= 1}
              onClick={() => onQuantityChange(item.id, item.quantity - 1)}
              type="button"
            >
              −
            </button>
            <span className="w-8 text-center text-sm font-semibold tabular-nums">
              {item.quantity}
            </span>
            <button
              aria-label={`Increase quantity for ${product.name}`}
              className="grid size-8 place-items-center rounded-md text-lg text-foreground transition hover:bg-surface-card"
              disabled={item.quantity >= 99}
              onClick={() => onQuantityChange(item.id, item.quantity + 1)}
              type="button"
            >
              +
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
            <button
              className="font-medium text-on-surface-variant transition hover:text-primary"
              onClick={() => onSaveForLater(item.id)}
              type="button"
            >
              Save for Later
            </button>
            <button
              className="font-medium text-on-surface-variant transition hover:text-feedback-danger"
              onClick={() => onRemove(item.id)}
              type="button"
            >
              Remove
            </button>
            <span className="font-semibold tabular-nums text-foreground">
              {formatPrice(item.unitPrice * item.quantity)}
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}

export function CartPage() {
  const {
    items,
    itemCount,
    isLoaded,
    cartError,
    refreshCart,
    setQuantity,
    setSavedForLater,
    removeItem,
  } = useCart();
  const { activeEntries, savedEntries } = useMemo(() => {
    const active: CartEntry[] = [];
    const saved: CartEntry[] = [];

    for (const item of items) {
      const entry = { item, product: getProduct(item) };
      if (item.savedForLater) {
        saved.push(entry);
      } else {
        active.push(entry);
      }
    }

    return { activeEntries: active, savedEntries: saved };
  }, [items]);
  const { subtotal, discount, discountedSubtotal, shipping, total } =
    calculateCartSummary(items);

  if (!isLoaded) {
    return (
      <main
        aria-busy="true"
        className="mx-auto min-h-[50vh] max-w-7xl px-4 py-12 text-sm text-text-muted sm:px-6 lg:px-8"
      >
        Loading your cart...
      </main>
    );
  }

  const amountToFreeShipping = Math.max(
    0,
    FREE_SHIPPING_THRESHOLD - discountedSubtotal,
  );
  const progress = Math.min(
    100,
    (discountedSubtotal / FREE_SHIPPING_THRESHOLD) * 100,
  );

  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-9 lg:px-8">
        {cartError && (
          <p
            className="mb-5 rounded-xl bg-feedback-danger/10 px-4 py-3 text-sm text-feedback-danger"
            role="alert"
          >
            {cartError}
          </p>
        )}
        {cartError && (
          <button
            className="mb-5 text-sm font-semibold text-primary hover:underline"
            onClick={() => void refreshCart()}
            type="button"
          >
            Retry loading cart
          </button>
        )}

        <section
          aria-label="Shipping progress"
          className="mb-7 rounded-2xl bg-surface-card p-4 shadow-sm sm:p-5"
        >
          <div className="flex items-start gap-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-primary-fixed text-primary">
              <StorefrontIcon className="size-5" name="truck" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-foreground">
                {shipping === 0
                  ? activeEntries.length > 0
                    ? "Your order qualifies for free shipping!"
                    : "Add items to your cart to see shipping options."
                  : `You’re ${formatPrice(amountToFreeShipping)} away from free shipping.`}
              </p>
              <p className="mt-1 text-xs text-text-muted">
                Free standard shipping on orders of {formatPrice(FREE_SHIPPING_THRESHOLD)} or more.
              </p>
            </div>
            {shipping > 0 && activeEntries.length > 0 && (
              <Link
                className="hidden shrink-0 text-xs font-semibold text-primary hover:underline sm:block"
                href="/products"
              >
                Explore products →
              </Link>
            )}
          </div>
          <div
            aria-label={`${Math.round(progress)}% of the way to free shipping`}
            aria-valuemax={100}
            aria-valuemin={0}
            aria-valuenow={Math.round(progress)}
            className="mt-4 h-2 overflow-hidden rounded-full bg-surface-container"
            role="progressbar"
          >
            <div
              className="h-full rounded-full bg-primary transition-[width]"
              style={{ width: `${progress}%` }}
            />
          </div>
        </section>

        <div className="mb-5 flex flex-wrap items-baseline gap-3">
          <h1 className="font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Shopping Cart
          </h1>
          <span className="rounded-full bg-secondary-container px-2.5 py-1 text-xs font-semibold text-secondary">
            {itemCount} {itemCount === 1 ? "item" : "items"}
          </span>
        </div>

        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.75fr)_minmax(280px,0.85fr)] lg:gap-8">
          <div className="space-y-4">
            {activeEntries.length > 0 ? (
              activeEntries.map((entry, index) => (
                <CartItemCard
                  entry={entry}
                  key={entry.item.id}
                  onQuantityChange={setQuantity}
                  onRemove={removeItem}
                  onSaveForLater={(itemId) => setSavedForLater(itemId, true)}
                  priority={index === 0}
                />
              ))
            ) : (
              <section className="rounded-2xl bg-surface-card px-5 py-12 text-center shadow-sm sm:py-16">
                <span className="mx-auto grid size-14 place-items-center rounded-full bg-surface-container-low text-primary">
                  <StorefrontIcon className="size-7" name="shopping-bag" />
                </span>
                <h2 className="mt-4 font-display text-xl font-bold text-foreground">
                  Your cart is empty
                </h2>
                <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-text-muted">
                  Browse our collection and add something you love to your cart.
                </p>
                <Link
                  className="mt-6 inline-flex h-11 items-center justify-center rounded-xl bg-primary-container px-5 text-sm font-semibold text-white transition hover:bg-primary"
                  href="/products"
                >
                  Continue Shopping
                </Link>
              </section>
            )}

            {savedEntries.length > 0 && (
              <section className="overflow-hidden rounded-2xl border border-border-subtle bg-surface-card shadow-sm">
                <div className="flex items-center justify-between bg-surface-container-low px-4 py-4 sm:px-5">
                  <div>
                    <h2 className="font-display text-base font-bold text-foreground">
                      Saved for Later
                    </h2>
                    <p className="mt-1 text-xs text-text-muted">
                      {savedEntries.length}{" "}
                      {savedEntries.length === 1 ? "item" : "items"} saved
                    </p>
                  </div>
                  <span className="text-primary" aria-hidden="true">
                    ♡
                  </span>
                </div>
                <div className="divide-y divide-border-subtle px-4 sm:px-5">
                  {savedEntries.map(({ item, product }) => (
                    <article
                      className="flex items-center gap-3 py-4 sm:gap-4"
                      key={item.id}
                    >
                      <Link
                        aria-label={`View ${product.name}`}
                        className="relative size-16 shrink-0 overflow-hidden rounded-lg bg-surface-container-low sm:size-20"
                        href={`/products/${product.id}`}
                      >
                        <Image
                          alt={product.imageAlt}
                          className="object-contain p-1"
                          fill
                          unoptimized
                          sizes="80px"
                          src={product.image}
                        />
                      </Link>
                      <div className="min-w-0 flex-1">
                        <h3 className="line-clamp-2 text-sm font-semibold text-foreground">
                          {product.name}
                        </h3>
                        <p className="mt-1 text-sm font-bold tabular-nums text-foreground">
                          {formatPrice(item.unitPrice)}
                        </p>
                      </div>
                      <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
                        <button
                          className="rounded-lg bg-primary-container px-3 py-2 text-xs font-semibold text-white transition hover:bg-primary"
                          onClick={() => setSavedForLater(item.id, false)}
                          type="button"
                        >
                          Move to Cart
                        </button>
                        <button
                          aria-label={`Remove ${product.name} from saved items`}
                          className="rounded-lg px-2 py-2 text-xs font-medium text-text-muted transition hover:bg-feedback-danger/10 hover:text-feedback-danger"
                          onClick={() => removeItem(item.id)}
                          type="button"
                        >
                          Remove
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            )}

            <Link
              className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
              href="/products"
            >
              ← Continue Shopping
            </Link>
          </div>

          <aside className="rounded-2xl bg-surface-card p-5 shadow-sm sm:p-6 lg:sticky lg:top-40">
            <h2 className="font-display text-lg font-bold text-foreground">
              Order Summary
            </h2>
            <div className="mt-4 space-y-3 border-y border-border-subtle py-4 text-sm">
              <div className="flex justify-between gap-3 text-on-surface-variant">
                <span>Subtotal</span>
                <span className="tabular-nums">{formatPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between gap-3 text-feedback-success">
                <span>Product discount</span>
                <span className="tabular-nums">−{formatPrice(discount)}</span>
              </div>
              <div className="flex justify-between gap-3 text-on-surface-variant">
                <span>Shipping</span>
                <span className="tabular-nums">
                  {shipping === 0 ? "FREE" : formatPrice(shipping)}
                </span>
              </div>
            </div>
            <div className="flex items-baseline justify-between gap-3 py-4">
              <span className="font-semibold text-foreground">Total</span>
              <span className="font-display text-2xl font-bold tabular-nums text-primary">
                {formatPrice(total)}
              </span>
            </div>
            <p className="mb-4 text-xs leading-5 text-text-muted">
              Shipping is free for orders of {formatPrice(FREE_SHIPPING_THRESHOLD)} or more.
            </p>
            {activeEntries.length > 0 ? (
              <Link
                className="flex h-12 w-full items-center justify-center rounded-xl bg-primary-container px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-primary"
                href="/checkout"
              >
                Proceed to Checkout
              </Link>
            ) : (
              <button
                className="flex h-12 w-full cursor-not-allowed items-center justify-center rounded-xl bg-primary-container px-4 text-sm font-semibold text-white opacity-50"
                disabled
                type="button"
              >
                Proceed to Checkout
              </button>
            )}
            <Link
              className="mt-4 block text-center text-xs font-semibold text-on-surface-variant hover:text-primary"
              href="/products"
            >
              Continue Shopping
            </Link>
            <p className="mt-5 border-t border-border-subtle pt-4 text-center text-xs leading-5 text-text-muted">
              Secure checkout · 30-day returns · 24/7 customer support
            </p>
          </aside>
        </div>
      </div>
    </main>
  );
}
