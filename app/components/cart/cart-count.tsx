"use client";

import { useCart } from "./cart-provider";

export function CartCount() {
  const { itemCount, isLoaded } = useCart();

  return (
    <span
      aria-label={`${isLoaded ? itemCount : 0} items in cart`}
      className="absolute -right-1.5 -top-1.5 flex size-4.5 items-center justify-center rounded-full bg-primary text-[9px] font-bold leading-none text-white"
    >
      {isLoaded ? itemCount : 0}
    </span>
  );
}