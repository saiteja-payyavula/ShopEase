"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { formatPrice } from "../../lib/format-price";
import { useCart } from "../cart/cart-provider";
import { StorefrontIcon } from "../storefront-icons";
import { useWishlist } from "../wishlist/wishlist-provider";
import { ProductCard } from "./product-card";
import type { ProductDetailContent } from "./product-detail-data";
import type { ListingProduct } from "./product-data";

type ProductDetailsProps = {
  product: ListingProduct;
  details: ProductDetailContent;
  relatedProducts: ListingProduct[];
};

const detailTabs = [
  { id: "description", label: "Product Description" },
  { id: "specifications", label: "Technical Specifications" },
  { id: "reviews", label: "Customer Reviews" },
  { id: "questions", label: "Questions & Answers" },
] as const;

type DetailTab = (typeof detailTabs)[number]["id"];

export function ProductDetails({
  product,
  details,
  relatedProducts,
}: ProductDetailsProps) {
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [selectedColor, setSelectedColor] = useState(
    details.colors[0]?.name ?? "",
  );
  const [selectedEditionIndex, setSelectedEditionIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<DetailTab>("description");
  const [notice, setNotice] = useState("");
  const [noticeIsError, setNoticeIsError] = useState(false);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const { addItem, itemCount, isLoaded } = useCart();
  const {
    isLoaded: isWishlistLoaded,
    isSaved,
    toggleItem,
  } = useWishlist();
  const productIsSaved = isSaved(product.id);

  const selectedEdition =
    details.editions[selectedEditionIndex] ?? details.editions[0];
  const price = product.price + selectedEdition.priceAdjustment;
  const originalPrice = product.originalPrice
    ? product.originalPrice + selectedEdition.originalPriceAdjustment
    : undefined;
  const discountPercent =
    originalPrice && originalPrice > price
      ? Math.round((1 - price / originalPrice) * 100)
      : 0;
  const selectedImage =
    details.gallery[selectedImageIndex] ?? details.gallery[0];
  const savingsAmount = originalPrice && originalPrice > price ? originalPrice - price : 0;

  async function addToCart() {
    const error = await addItem(product, quantity, {
      color: selectedColor || undefined,
      variant: selectedEdition.name,
      price,
      originalPrice,
    });
    setNoticeIsError(Boolean(error));
    setNotice(
      error ??
        `${quantity} ${product.name} added to your cart${selectedColor ? ` in ${selectedColor}` : ""}.`,
    );
  }

  async function addRelatedProduct(relatedProduct: ListingProduct) {
    const error = await addItem(relatedProduct);
    setNoticeIsError(Boolean(error));
    setNotice(error ?? `${relatedProduct.name} added to your cart.`);
  }

  async function toggleWishlist() {
    const error = await toggleItem(product);
    setNoticeIsError(Boolean(error));
    setNotice(
      error ??
        (productIsSaved
          ? `${product.name} removed from your wishlist.`
          : `${product.name} added to your wishlist.`),
    );
  }

  function openLightbox(index: number) {
    setSelectedImageIndex(index);
    setIsLightboxOpen(true);
  }

  function closeLightbox() {
    setIsLightboxOpen(false);
  }

  function handleLightboxKeyDown(event: React.KeyboardEvent) {
    if (event.key === "Escape") {
      closeLightbox();
    } else if (event.key === "ArrowLeft") {
      setSelectedImageIndex((prev) =>
        prev === 0 ? details.gallery.length - 1 : prev - 1,
      );
    } else if (event.key === "ArrowRight") {
      setSelectedImageIndex((prev) =>
        prev === details.gallery.length - 1 ? 0 : prev + 1,
      );
    }
  }

  return (
    <main className="min-h-screen bg-background">
      <nav
        aria-label="Breadcrumb"
        className="bg-surface-container-low px-4 py-3 text-xs text-text-muted sm:px-6 lg:px-8"
      >
        <ol className="mx-auto flex max-w-7xl flex-wrap items-center gap-2">
          <li>
            <Link className="hover:text-primary" href="/">
              Home
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link className="hover:text-primary" href="/products">
              Products
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="max-w-[65vw] truncate font-medium text-foreground sm:max-w-xl">
            {product.name}
          </li>
        </ol>
      </nav>

      <section className="mx-auto grid w-full max-w-7xl gap-7 px-4 py-6 sm:px-6 sm:py-8 lg:grid-cols-2 lg:gap-10 lg:px-8">
        <div className="grid content-start gap-3 lg:sticky lg:top-40">
          <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-surface-card p-3 shadow-sm sm:aspect-square sm:p-5">
            {details.badges && details.badges.length > 0 && (
              <div className="absolute left-5 top-5 z-10 flex flex-col gap-2">
                {details.badges.map((badge, index) => (
                  <span
                    className={`w-fit rounded-full px-3 py-1 text-[10px] font-bold shadow-sm backdrop-blur ${
                      index === 0
                        ? "bg-white/90 uppercase tracking-wide text-primary"
                        : "bg-foreground/90 text-white"
                    }`}
                    key={badge}
                  >
                    {badge}
                  </span>
                ))}
              </div>
            )}
            {selectedImage && (
              <button
                aria-label={`Zoom ${selectedImage.alt}`}
                className="absolute inset-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-2"
                onClick={() => openLightbox(selectedImageIndex)}
                type="button"
              >
                <Image
                  alt={selectedImage.alt}
                  className="object-contain transition-transform duration-500 hover:scale-[1.02]"
                  fill
                  loading="eager"
                  unoptimized
                  sizes="(max-width: 1023px) 100vw, 50vw"
                  src={selectedImage.src}
                />
              </button>
            )}
            {product.badge && (
              <span className="absolute bottom-4 left-4 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-primary shadow-sm backdrop-blur">
                {product.badge}
              </span>
            )}
          </div>

          <div
            aria-label="Product image gallery"
            className="grid grid-cols-6 gap-2"
          >
            {details.gallery.map((image, index) => (
              <button
                aria-label={`View ${image.label} image`}
                aria-pressed={selectedImageIndex === index}
                className={`relative aspect-square overflow-hidden rounded-xl bg-surface-card p-1 transition-shadow ${
                  selectedImageIndex === index
                    ? "ring-2 ring-primary ring-offset-1"
                    : "ring-1 ring-border-subtle hover:ring-primary/50"
                }`}
                key={`${image.label}-${image.src}`}
                onClick={() => setSelectedImageIndex(index)}
                onDoubleClick={() => openLightbox(index)}
                type="button"
              >
                <Image
                  alt=""
                  className="rounded-lg object-contain"
                  fill
                  unoptimized
                  sizes="(max-width: 639px) 15vw, 100px"
                  src={image.src}
                />
              </button>
            ))}
          </div>
          <p className="text-center text-xs text-text-muted">
            Select an image to view another product angle. Double-click to zoom.
          </p>
        </div>

        <div className="flex flex-col gap-5">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-primary">
                {product.brand}
              </span>
              <span className="rounded-full bg-primary-light px-3 py-1 text-[10px] font-semibold text-primary">
                {product.category}
              </span>
            </div>
            <h1 className="font-display text-2xl font-bold leading-snug tracking-tight text-foreground sm:text-3xl">
              {details.title ?? product.name}
            </h1>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
              <span
                aria-label={`${product.rating.toFixed(1)} out of 5 stars`}
                className="inline-flex items-center gap-1 font-semibold text-foreground"
              >
                <StorefrontIcon className="size-4 text-primary" name="star" />
                {product.rating.toFixed(1)}
              </span>
              <button
                className="text-primary hover:underline"
                onClick={() => setActiveTab("reviews")}
                type="button"
              >
                {new Intl.NumberFormat("en-IN").format(product.reviewCount)} reviews
              </button>
              {details.monthlySales && (
                <span className="text-feedback-success">
                  {new Intl.NumberFormat("en-IN").format(details.monthlySales)}+
                  {" "}bought this month
                </span>
              )}
            </div>
          </div>

          <div className="rounded-2xl bg-surface-card p-4 shadow-sm sm:p-5">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-2">
              <span className="font-display text-3xl font-bold text-foreground sm:text-4xl">
                {formatPrice(price)}
              </span>
              {originalPrice && originalPrice > price && (
                <>
                  <span className="text-base text-text-muted line-through">
                    {formatPrice(originalPrice)}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-primary-light px-2.5 py-1 text-xs font-bold text-primary">
                    <StorefrontIcon className="size-3" name="sparkles" />
                    Save {formatPrice(savingsAmount)} ({discountPercent}% off)
                  </span>
                </>
              )}
            </div>
            <p className="mt-2 text-xs text-text-muted">
              Inclusive of all taxes. Free shipping on eligible orders.
            </p>
          </div>

          <div className="rounded-2xl bg-surface-container-low p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
              <span className="inline-flex items-center gap-2 font-semibold text-feedback-success">
                <span aria-hidden="true" className="size-2 rounded-full bg-feedback-success" />
                {product.inStock ? "In stock and ready to ship" : "Currently unavailable"}
              </span>
              <span className="text-xs text-text-muted">
                SKU: {product.id.toUpperCase()}
              </span>
            </div>
            <p className="mt-3 rounded-xl bg-surface-card p-3 text-xs leading-5 text-on-surface-variant">
              Order today for fast delivery. Free standard delivery and a
              7-day replacement guarantee for defective items.
            </p>
          </div>

          {details.colors.length > 0 && (
            <fieldset className="space-y-3">
              <legend className="text-sm font-semibold text-foreground">
                Color: <span className="font-normal text-primary">{selectedColor}</span>
              </legend>
              <div
                aria-label="Available colors"
                className="flex flex-wrap gap-3"
                role="radiogroup"
              >
                {details.colors.map((color) => (
                  <button
                    aria-checked={selectedColor === color.name}
                    aria-label={`Select color ${color.name}`}
                    className={`size-10 rounded-full border-2 border-white shadow-sm ring-offset-2 transition ${
                      selectedColor === color.name
                        ? "ring-2 ring-primary"
                        : "ring-1 ring-border-subtle hover:ring-primary/50"
                    }`}
                    key={color.name}
                    onClick={() => setSelectedColor(color.name)}
                    role="radio"
                    style={{ backgroundColor: color.hex }}
                    title={color.name}
                    type="button"
                  />
                ))}
              </div>
            </fieldset>
          )}

          <fieldset className="space-y-3">
            <legend className="text-sm font-semibold text-foreground">
              Select edition
            </legend>
            <div className="grid gap-3 sm:grid-cols-2">
              {details.editions.map((edition, index) => {
                const editionPrice = product.price + edition.priceAdjustment;
                return (
                  <button
                    aria-pressed={selectedEditionIndex === index}
                    className={`rounded-xl bg-surface-card p-4 text-left shadow-sm transition ${
                      selectedEditionIndex === index
                        ? "ring-2 ring-primary"
                        : "ring-1 ring-border-subtle hover:ring-primary/50"
                    }`}
                    key={edition.name}
                    onClick={() => setSelectedEditionIndex(index)}
                    type="button"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <span className="block text-sm font-bold text-foreground truncate">
                          {edition.name}
                        </span>
                        <span className="mt-1 block text-xs leading-5 text-text-muted">
                          {edition.description}
                        </span>
                      </div>
                      <span className="shrink-0 font-semibold text-primary whitespace-nowrap">
                        {formatPrice(editionPrice)}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </fieldset>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-stretch">
            <div className="flex h-12 items-center rounded-xl bg-surface-card px-1 shadow-sm sm:min-w-[140px]">
              <button
                aria-label="Decrease quantity"
                className="grid size-10 place-items-center rounded-lg text-lg hover:bg-surface-container disabled:opacity-40"
                disabled={quantity <= 1}
                onClick={() => setQuantity((value) => Math.max(1, value - 1))}
                type="button"
              >
                <StorefrontIcon className="size-5" name="minus" />
              </button>
              <span aria-label="Quantity" className="w-8 text-center text-sm font-semibold">
                {quantity}
              </span>
              <button
                aria-label="Increase quantity"
                className="grid size-10 place-items-center rounded-lg text-lg hover:bg-surface-container disabled:opacity-40"
                disabled={quantity >= 10}
                onClick={() => setQuantity((value) => Math.min(10, value + 1))}
                type="button"
              >
                <StorefrontIcon className="size-5" name="plus" />
              </button>
            </div>
            <button
              className="flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              disabled={!product.inStock || !isLoaded}
              onClick={() => void addToCart()}
              type="button"
            >
              <StorefrontIcon className="size-4" name="shopping-bag" />
              Add to Cart
              {itemCount > 0 && (
                <span className="ml-1 bg-white/20 rounded-full px-2 text-xs">
                  ({itemCount})
                </span>
              )}
            </button>
            <button
              aria-pressed={productIsSaved}
              className="flex h-12 items-center justify-center gap-2 rounded-xl border border-border-subtle bg-white px-4 text-sm font-semibold transition hover:bg-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              disabled={!isWishlistLoaded}
              onClick={() => void toggleWishlist()}
              type="button"
            >
              <StorefrontIcon
                className="size-4"
                fill={productIsSaved ? "currentColor" : "none"}
                name="heart"
              />
              <span className="hidden sm:inline">
                {productIsSaved ? "Remove from Wishlist" : "Add to Wishlist"}
              </span>
              <span className="sr-only">
                {productIsSaved ? "Remove from Wishlist" : "Add to Wishlist"}
              </span>
            </button>
          </div>

          {notice && (
            <p
              aria-live={noticeIsError ? "assertive" : "polite"}
              className={`rounded-lg px-3 py-2 text-sm ${
                noticeIsError
                  ? "bg-feedback-danger/10 text-feedback-danger"
                  : "bg-primary-light text-primary"
              }`}
              role={noticeIsError ? "alert" : "status"}
            >
              {notice}
            </p>
          )}

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {details.highlights.map((highlight) => (
              <div
                className="rounded-xl bg-surface-card p-3 shadow-sm"
                key={highlight.title}
              >
                <h2 className="text-xs font-bold text-foreground">
                  {highlight.title}
                </h2>
                <p className="mt-1 text-xs leading-5 text-text-muted">
                  {highlight.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section
        className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8"
        id="product-information"
      >
        <div
          aria-label="Product information"
          className="mb-5 flex gap-2 overflow-x-auto pb-2"
          role="tablist"
        >
          {detailTabs.map((tab) => (
            <button
              aria-controls="product-information-panel"
              aria-selected={activeTab === tab.id}
              className={`shrink-0 rounded-xl px-4 py-2.5 text-xs font-semibold transition ${
                activeTab === tab.id
                  ? "bg-primary text-white shadow-sm"
                  : "text-text-muted hover:bg-surface-container hover:text-foreground"
              }`}
              id={`product-tab-${tab.id}`}
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              role="tab"
              type="button"
            >
              {tab.label}
              {tab.id === "reviews" &&
                ` (${new Intl.NumberFormat("en-IN").format(product.reviewCount)})`}
            </button>
          ))}
        </div>

        <div
          aria-labelledby={`product-tab-${activeTab}`}
          className="min-h-64"
          id="product-information-panel"
          role="tabpanel"
          tabIndex={0}
        >
          {activeTab === "description" && (
            <div className="space-y-6">
              <div className="rounded-2xl bg-surface-card p-5 shadow-sm sm:p-7">
                <p className="max-w-4xl text-sm leading-7 text-on-surface-variant">
                  {details.description}
                </p>
                {details.highlights.length > 0 && (
                  <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {details.highlights.map((highlight) => (
                      <article
                        className="rounded-xl bg-surface-container-low p-4"
                        key={highlight.title}
                      >
                        <h3 className="text-sm font-bold text-foreground">
                          {highlight.title}
                        </h3>
                        <p className="mt-2 text-xs leading-5 text-text-muted">
                          {highlight.description}
                        </p>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === "specifications" && (
            <div className="rounded-2xl bg-surface-card p-5 shadow-sm sm:p-7">
              <h2 className="font-display text-lg font-bold text-foreground">
                Technical specifications
              </h2>
              <dl className="mt-4 grid gap-2 sm:grid-cols-2">
                {details.specifications.map(({ label, value }, index) => (
                  <div
                    className={`flex flex-col justify-between gap-1 rounded-lg px-4 py-3 text-sm sm:flex-row sm:items-center ${
                      index % 2 === 0 ? "bg-surface-container-low" : ""
                    }`}
                    key={label}
                  >
                    <dt className="text-text-muted">{label}</dt>
                    <dd className="font-medium text-foreground sm:text-right">
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          )}

          {activeTab === "reviews" && (
            <div className="space-y-4">
              <div className="grid gap-5 rounded-2xl bg-surface-card p-5 shadow-sm sm:grid-cols-[180px_1fr] sm:items-center sm:p-7">
                <div className="text-center">
                  <p className="font-display text-4xl font-bold text-foreground">
                    {product.rating.toFixed(1)}
                  </p>
                  <p aria-hidden="true" className="mt-1 text-primary">
                    <span className="flex items-center justify-center gap-0.5">
                      <StorefrontIcon className="size-4" name="star" />
                      <StorefrontIcon className="size-4" name="star" />
                      <StorefrontIcon className="size-4" name="star" />
                      <StorefrontIcon className="size-4" name="star" />
                      <StorefrontIcon className="size-4" name="star" />
                    </span>
                  </p>
                  <p className="mt-1 text-xs text-text-muted">
                    {new Intl.NumberFormat("en-IN").format(product.reviewCount)}{" "}
                    customer reviews
                  </p>
                </div>
                <div className="space-y-2">
                  {[82, 12, 4, 1, 1].map((percentage, index) => (
                    <div className="flex items-center gap-3 text-xs" key={index}>
                      <span className="w-10 text-text-muted">{5 - index} star</span>
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-surface-container">
                          <div
                            className="h-full rounded-full bg-primary"
                            style={{ width: `${percentage}%` }}
                          />
                      </div>
                      <span className="w-8 text-right text-text-muted">
                        {percentage}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>
              {details.reviews.map((review) => (
                <article
                  className="rounded-2xl bg-surface-card p-5 shadow-sm sm:p-6"
                  key={`${review.name}-${review.title}`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-bold text-foreground">
                        {review.name}
                      </h3>
                      <p className="mt-1 text-xs text-text-muted">
                        {review.location} · {review.variant}
                      </p>
                    </div>
                    <span
                      aria-label={`${review.rating} out of 5 stars`}
                      className="inline-flex items-center gap-0.5 text-sm text-primary"
                    >
                      {[...Array(5)].map((_, i) => (
                        <StorefrontIcon
                          key={i}
                          className={`size-4 ${
                            i < Math.round(review.rating) ? "text-primary" : "text-text-muted"
                          }`}
                          fill={i < Math.round(review.rating) ? "currentColor" : "none"}
                          name="star"
                        />
                      ))}
                    </span>
                  </div>
                  <h4 className="mt-4 text-sm font-semibold text-foreground">
                    {review.title}
                  </h4>
                  <p className="mt-2 text-sm leading-6 text-on-surface-variant">
                    {review.body}
                  </p>
                </article>
              ))}
            </div>
          )}

          {activeTab === "questions" && (
            <div className="rounded-2xl bg-surface-card p-5 shadow-sm sm:p-7">
              <h2 className="font-display text-lg font-bold text-foreground">
                Customer questions and answers
              </h2>
              <div className="mt-4 divide-y divide-border-subtle">
                {details.questions.map(({ question, answer }) => (
                  <article className="py-4 first:pt-0 last:pb-0" key={question}>
                    <h3 className="text-sm font-semibold text-foreground">
                      <span className="mr-2 text-primary">Q:</span>
                      {question}
                    </h3>
                    <p className="mt-2 pl-6 text-sm leading-6 text-text-muted">
                      <span className="mr-2 font-bold text-feedback-success">A:</span>
                      {answer}
                    </p>
                  </article>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {relatedProducts.length > 0 && (
        <section className="bg-surface-container-low px-4 py-10 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-primary">
              Curated recommendations
            </p>
            <h2 className="mt-1 font-display text-xl font-bold text-foreground sm:text-2xl">
              Customers also viewed
            </h2>
            <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
              {relatedProducts.map((relatedProduct) => (
                <ProductCard
                  key={relatedProduct.id}
                  onAddToCart={addRelatedProduct}
                  product={relatedProduct}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {isLightboxOpen && (
        <div
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
          onClick={closeLightbox}
          onKeyDown={handleLightboxKeyDown}
          role="dialog"
          tabIndex={-1}
        >
          <div
            className="relative max-w-4xl w-full aspect-square max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              aria-label="Close image zoom"
              className="absolute -top-12 right-0 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              onClick={closeLightbox}
              type="button"
            >
              <StorefrontIcon className="size-5" name="eye" />
            </button>
            <button
              aria-label="Previous image"
              className="absolute left-4 top-1/2 z-10 -translate-y-1/2 flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:left-0"
              onClick={() =>
                setSelectedImageIndex((prev) =>
                  prev === 0 ? details.gallery.length - 1 : prev - 1,
                )
              }
              onClickCapture={(e) => e.stopPropagation()}
              type="button"
            >
              <StorefrontIcon className="size-6" name="chevron-down" />
            </button>
            <Image
              alt={details.gallery[selectedImageIndex]?.alt}
              className="object-contain"
              fill
              priority
              unoptimized
              sizes="100vw"
              src={details.gallery[selectedImageIndex]?.src}
            />
            <button
              aria-label="Next image"
              className="absolute right-4 top-1/2 z-10 -translate-y-1/2 flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:right-0"
              onClick={() =>
                setSelectedImageIndex((prev) =>
                  prev === details.gallery.length - 1 ? 0 : prev + 1,
                )
              }
              onClickCapture={(e) => e.stopPropagation()}
              type="button"
            >
              <StorefrontIcon className="size-6" name="chevron-down" style={{ transform: "rotate(180deg)" }} />
            </button>
          </div>
          <div
            aria-label="Zoom thumbnails"
            className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2"
            role="tablist"
          >
            {details.gallery.map((image, index) => (
              <button
                aria-label={`View ${image.label} image in zoom`}
                aria-selected={selectedImageIndex === index}
                className={`relative aspect-square w-16 overflow-hidden rounded-lg transition ${
                  selectedImageIndex === index
                    ? "ring-2 ring-white"
                    : "opacity-50 hover:opacity-75"
                }`}
                key={`${image.label}-${image.src}`}
                onClick={() => setSelectedImageIndex(index)}
                onClickCapture={(e) => e.stopPropagation()}
                role="tab"
                type="button"
              >
                <Image
                  alt=""
                  className="rounded-md object-cover"
                  fill
                  unoptimized
                  sizes="64px"
                  src={image.src}
                />
              </button>
            ))}
          </div>
        </div>
      )}
    </main>
  );
}
