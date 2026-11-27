import Link from "next/link";
import { StorefrontIcon } from "./storefront-icons";

export function StorefrontLogo() {
  return (
    <Link
      aria-label="ShopEase home"
      className="inline-flex shrink-0 items-center gap-2.5"
      href="/"
    >
      <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-white">
        <StorefrontIcon className="size-5" name="shopping-bag" />
      </span>
      <span className="font-display text-xl font-bold tracking-tight text-foreground sm:text-2xl">
        ShopEase
      </span>
    </Link>
  );
}