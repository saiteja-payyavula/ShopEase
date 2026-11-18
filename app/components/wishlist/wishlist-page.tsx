"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { formatPrice } from "../../lib/format-price";
import { useAuth } from "../account/auth-provider";
import { useCart } from "../cart/cart-provider";
import type { ListingProduct } from "../products/product-data";
import { StorefrontIcon } from "../storefront-icons";
import { useWishlist } from "./wishlist-provider";

function WishlistItemCard({
  product,
  onRemove,
  onAddToCart,
  isCartLoaded,
}: {
  product: ListingProduct;
  onRemove: (productSlug: string) => void;
  onAddToCart: (product: ListingProduct) => void;
  isCartLoaded: boolean;
}) {
  const hasDiscount =
    product.originalPrice !== undefined &&
    product.originalPrice > product.price;

  return (
    <article className="grid gap-4 rounded-2xl bg-surface-card p-4 shadow-sm sm:grid-cols-[144px_minmax(0,1fr)] sm:gap-5">
      <Link
        aria-label={`View ${product.name}`}
        className="relative aspect-square overflow-hidden rounded-xl bg-surface-container-low sm:size-36"
        href={`/products/${product.id}`}
      >
        <Image
          alt={product.imageAlt}
          className="object-contain p-2"
          fill
          unoptimized
          sizes="(max-width: 639px) 100vw, 144px"
          src={product.image}
        />
      </Link>

      <div className="flex min-w-0 flex-col">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-wider text-primary">
              {product.brand} · {product.category}
            </p>
            <h2 className="mt-1 text-base font-semibold leading-5 text-foreground">
              <Link className="hover:text-primary" href={`/products/${product.id}`}>
                {product.name}
              </Link>
            </h2>
            <p
              className={`mt-2 text-xs font-semibold ${
                product.inStock ? "text-feedback-success" : "text-feedback-danger"
              }`}
            >
              {product.inStock ? "In stock" : "Currently unavailable"}
            </p>
          </div>

          <div className="shrink-0 sm:text-right">
            <p className="text-lg font-bold tabular-nums text-foreground">
              {formatPrice(product.price)}
            </p>
            {hasDiscount && product.originalPrice !== undefined && (
              <p className="text-xs tabular-nums text-text-muted line-through">
                {formatPrice(product.originalPrice)}
              </p>
            )}
          </div>
        </div>

        <div className="mt-auto flex flex-wrap items-center gap-3 border-t border-border-subtle pt-4">
          <button
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-primary-container px-4 text-xs font-semibold text-white transition hover:bg-primary disabled:cursor-not-allowed disabled:opacity-50"
            disabled={!product.inStock || !isCartLoaded}
            onClick={() => onAddToCart(product)}
            type="button"
          >
            <StorefrontIcon className="size-4" name="shopping-bag" />
            Add to Cart
          </button>
          <button
            aria-label={`Remove ${product.name} from wishlist`}
            className="h-10 rounded-lg px-3 text-xs font-semibold text-on-surface-variant transition hover:bg-feedback-danger/10 hover:text-feedback-danger"
            onClick={() => onRemove(product.id)}
            type="button"
          >
            Remove
          </button>
        </div>
      </div>
    </article>
  );
}

export function WishlistPage() {
  const { user } = useAuth();
  const {
    items,
    isLoaded,
    wishlistError,
    removeItem,
    refreshWishlist,
  } = useWishlist();
  const { addItem, isLoaded: isCartLoaded } = useCart();
  const [cartActionError, setCartActionError] = useState<string | null>(null);

  async function addProductToCart(product: ListingProduct) {
    setCartActionError(await addItem(product));
  }

  if (!isLoaded) {
    return (
      <main
        aria-busy="true"
        className="mx-auto min-h-[50vh] max-w-7xl px-4 py-12 text-sm text-text-muted sm:px-6 lg:px-8"
      >
        Loading your wishlist...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto max-w-7xl px-4 py-7 sm:px-6 sm:py-10 lg:px-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-primary">
              Saved favorites
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              My Wishlist
            </h1>
          </div>
          <span className="rounded-full bg-secondary-container px-3 py-1.5 text-xs font-semibold text-secondary">
            {items.length} {items.length === 1 ? "item" : "items"}
          </span>
        </div>

        {!user && (
          <p className="mb-5 rounded-xl bg-primary-fixed px-4 py-3 text-sm text-foreground">
            Guest wishlist items last for this visit.{" "}
            <Link className="font-semibold text-primary hover:underline" href="/login">
              Sign in to sync them to your account
            </Link>
            .
          </p>
        )}

        {(wishlistError || cartActionError) && (
          <div
            className="mb-5 space-y-3 rounded-xl bg-feedback-danger/10 px-4 py-3 text-sm text-feedback-danger"
            role="alert"
          >
            {wishlistError && <p>{wishlistError}</p>}
            {cartActionError && <p>{cartActionError}</p>}
            {wishlistError && user && (
              <button
                className="font-semibold underline"
                onClick={() => void refreshWishlist()}
                type="button"
              >
                Retry loading wishlist
              </button>
            )}
          </div>
        )}

        {items.length === 0 ? (
          <section className="rounded-2xl bg-surface-card px-5 py-12 text-center shadow-sm sm:py-16">
            <span className="mx-auto grid size-14 place-items-center rounded-full bg-surface-container-low text-primary">
              <StorefrontIcon className="size-7" name="heart" />
            </span>
            <h2 className="mt-4 font-display text-xl font-bold text-foreground">
              Your wishlist is empty
            </h2>
            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-text-muted">
              Save products you love and come back to them whenever you’re ready.
            </p>
            <Link
              className="mt-6 inline-flex h-11 items-center justify-center rounded-xl bg-primary-container px-5 text-sm font-semibold text-white transition hover:bg-primary"
              href="/products"
            >
              Explore Products
            </Link>
          </section>
        ) : (
          <div className="grid items-start gap-4 lg:grid-cols-2">
            {items.map((product) => (
              <WishlistItemCard
                isCartLoaded={isCartLoaded}
                key={product.id}
                onAddToCart={(item) => void addProductToCart(item)}
                onRemove={(slug) => void removeItem(slug)}
                product={product}
              />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
