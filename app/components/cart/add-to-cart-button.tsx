"use client";

import { useState, type ReactNode } from "react";
import { catalogProducts } from "../products/product-data";
import { useCart } from "./cart-provider";

export function AddToCartButton({
  productId,
  className,
  children,
}: {
  productId: string;
  className: string;
  children: ReactNode;
}) {
  const product = catalogProducts.find((item) => item.id === productId);
  if (!product) {
    throw new Error(`Missing catalog product "${productId}" for cart action.`);
  }

  const { addItem, isLoaded } = useCart();
  const [notice, setNotice] = useState("");
  const [hasError, setHasError] = useState(false);

  return (
    <>
      <button
        aria-label={`Add ${product.name} to cart`}
        className={className}
        disabled={!product.inStock || !isLoaded}
        onClick={async () => {
          const error = await addItem(product);
          setHasError(Boolean(error));
          setNotice(error ?? `${product.name} added to your cart.`);
        }}
        type="button"
      >
        {children}
      </button>
      <span
        aria-live={hasError ? "assertive" : "polite"}
        className="sr-only"
        role={hasError ? "alert" : "status"}
      >
        {notice}
      </span>
    </>
  );
}
