"use client";

import Link from "next/link";
import { useAuth } from "./auth-provider";
import { StorefrontIcon } from "../storefront-icons";

export function AccountHeaderLink() {
  const { user, isLoaded } = useAuth();
  const label = user ? "My account" : isLoaded ? "Sign in" : "Account";
  const accountText = user
    ? user.name
    : isLoaded
      ? "Sign in"
      : "Loading";

  return (
    <Link
      aria-label={label}
      className="flex size-10 items-center justify-center rounded-lg text-on-surface-variant transition-colors hover:bg-surface-container-low hover:text-primary sm:w-auto sm:gap-2 sm:px-2"
      href={user ? "/account" : "/login"}
      prefetch={false}
    >
      <StorefrontIcon className="size-5" name="user" />
      <span className="hidden text-left lg:block">
        <span className="block text-[10px] font-bold uppercase leading-tight tracking-wider text-text-muted">
          {user ? "My account" : "Welcome"}
        </span>
        <span className="block max-w-32 truncate text-xs font-semibold text-foreground">
          {accountText}
        </span>
      </span>
    </Link>
  );
}
