"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { formatPrice } from "../../lib/format-price";
import { useCart } from "../cart/cart-provider";
import { useWishlist } from "../wishlist/wishlist-provider";
import { StorefrontIcon } from "../storefront-icons";
import type { ListingProduct } from "./product-data";

export function ProductCard({
  product,
  onAddToCart,
}: {
  product: ListingProduct;
  onAddToCart: (product: ListingProduct) => void;
}) {
  const { isLoaded } = useCart();
  const {
    isSaved,
    isLoaded: isWishlistLoaded,
    toggleItem,
  } = useWishlist();
  const [wishlistError, setWishlistError] = useState("");
  const saved = isSaved(product.id);
  const discountPercent = product.originalPrice
    ? Math.round((1 - product.price / product.originalPrice) * 100)
    : 0;

  return (
    <article className="group flex h-full flex-col rounded-xl bg-surface-card p-3 shadow-sm transition-shadow duration-200 hover:shadow-lg sm:p-4">
      <div className="relative aspect-[4/5] overflow-hidden rounded-lg bg-surface-container-low">
        <Link
          aria-label={`View ${product.name}`}
          className="absolute inset-0"
          href={`/products/${product.id}`}
        >
          <Image
            alt={product.imageAlt}
            className="object-cover transition-transform duration-300 group-hover:scale-105"
            fill
            unoptimized
            sizes="(max-width: 639px) 46vw, (max-width: 1023px) 30vw, 240px"
            src={product.image}
          />
          <div className="absolute left-2 top-2 flex max-w-[75%] flex-col items-start gap-1">
            {product.badge && (
              <span className="rounded-full bg-primary px-2 py-1 text-[9px] font-bold uppercase tracking-wide text-white">
                {product.badge}
              </span>
            )}
            {discountPercent > 0 && (
              <span className="rounded-full bg-feedback-danger px-2 py-1 text-[9px] font-bold text-white">
                -{discountPercent}%
              </span>
            )}
          </div>
        </Link>
        <button
          aria-label={
            saved
              ? `Remove ${product.name} from wishlist`
              : `Add ${product.name} to wishlist`
          }
          aria-pressed={saved}
          className={`absolute right-2 top-2 z-10 flex size-8 items-center justify-center rounded-full bg-white/95 shadow-sm transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
            saved
              ? "text-feedback-danger"
              : "text-text-muted hover:text-feedback-danger"
          }`}
          disabled={!isWishlistLoaded}
          onClick={async (event) => {
            event.preventDefault();
            event.stopPropagation();
            setWishlistError(
              (await toggleItem(product)) ??
                "",
            );
          }}
          type="button"
        >
          <StorefrontIcon
            className="size-4"
            fill={saved ? "currentColor" : "none"}
            name="heart"
          />
        </button>
        {wishlistError && (
          <span className="sr-only" role="alert">
            {wishlistError}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col pt-3">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-[10px] font-bold uppercase tracking-wider text-text-muted">
            {product.brand}
          </span>
          <span
            className={`inline-flex shrink-0 items-center gap-1 text-[10px] font-semibold ${
              product.inStock ? "text-feedback-success" : "text-feedback-danger"
            }`}
          >
            <span
              aria-hidden="true"
              className={`size-1.5 rounded-full ${
                product.inStock ? "bg-feedback-success" : "bg-feedback-danger"
              }`}
            />
            {product.inStock ? "In Stock" : "Out of Stock"}
          </span>
        </div>
        <p className="mt-1 text-[10px] text-text-muted">{product.category}</p>
        <h2 className="mt-1 line-clamp-2 min-h-10 text-sm font-semibold leading-5 text-foreground transition-colors group-hover:text-primary">
          <Link href={`/products/${product.id}`}>{product.name}</Link>
        </h2>
        <div className="mt-2 flex items-center gap-1.5 text-xs">
          <span
            aria-label={`${product.rating} out of 5 stars`}
            className="font-semibold text-amber-500"
          >
            ★ {product.rating.toFixed(1)}
          </span>
          <span className="text-text-muted">
            ({new Intl.NumberFormat("en-IN").format(product.reviewCount)})
          </span>
        </div>

        <div className="mt-auto flex flex-wrap items-baseline gap-x-2 pt-3 tabular-nums">
          <span className="text-base font-bold text-foreground sm:text-lg">
            {formatPrice(product.price)}
          </span>
          {product.originalPrice && (
            <span className="text-xs text-text-muted line-through">
              {formatPrice(product.originalPrice)}
            </span>
          )}
        </div>
        <button
          className="mt-3 flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-primary-container text-xs font-semibold text-white shadow-sm transition-colors hover:bg-primary active:scale-[0.99]"
          disabled={!product.inStock || !isLoaded}
          onClick={() => onAddToCart(product)}
          type="button"
        >
          <StorefrontIcon className="size-4" name="shopping-bag" />
          Add to Cart
        </button>
      </div>
    </article>
  );
}
