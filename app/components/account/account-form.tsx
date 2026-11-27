"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import { StorefrontIcon } from "../storefront-icons";

export function AccountPageShell({
  eyebrow,
  title,
  description,
  children,
  widthClass = "max-w-2xl",
}: {
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
  widthClass?: string;
}) {
  return (
    <main className="min-h-[60vh] bg-background px-4 py-8 sm:px-6 sm:py-12">
      <div className={`mx-auto ${widthClass}`}>
        <div className="mb-6">
          <p className="text-xs font-bold uppercase tracking-wider text-primary">
            {eyebrow}
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-foreground sm:text-3xl">
            {title}
          </h1>
          <p className="mt-2 text-sm leading-6 text-text-muted">
            {description}
          </p>
        </div>
        {children}
      </div>
    </main>
  );
}

export function DemoAuthNotice({
  details = "Profile details are stored in this browser only. There is no backend authentication.",
  warnAgainstRealPasswords = false,
}: {
  details?: string;
  warnAgainstRealPasswords?: boolean;
}) {
  return (
    <aside className="rounded-xl border border-primary/15 bg-primary-fixed/40 p-4 text-sm leading-5 text-on-surface-variant">
      <p className="font-semibold text-primary">Frontend demo only</p>
      <p className="mt-1">{details}</p>
      {warnAgainstRealPasswords && (
        <p className="mt-1 font-medium">
          Do not enter a real password. Password text is never saved or verified.
        </p>
      )}
    </aside>
  );
}

export function AccountField({
  id,
  label,
  value,
  onChange,
  type = "text",
  autoComplete,
  inputMode,
  maxLength,
  minLength,
  error,
  required = false,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: "text" | "email" | "tel" | "password";
  autoComplete?: string;
  inputMode?: "text" | "email" | "tel" | "numeric";
  maxLength?: number;
  minLength?: number;
  error?: string;
  required?: boolean;
}) {
  const [showPassword, setShowPassword] = useState(false);
  const isPasswordField = type === "password";

  return (
    <div className="min-w-0">
      <label
        className="mb-1.5 block text-sm font-medium text-foreground"
        htmlFor={id}
      >
        {label}
        {required && <span className="ml-1 text-feedback-danger">*</span>}
      </label>
      <div className="relative">
        <input
          aria-describedby={error ? `${id}-error` : undefined}
          aria-invalid={Boolean(error)}
          autoComplete={autoComplete}
          className={`h-11 w-full rounded-lg border bg-white px-3 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-focus-ring/40 ${
            error ? "border-feedback-danger" : "border-border-subtle"
          } ${isPasswordField ? "pr-11" : ""}`}
          id={id}
          inputMode={inputMode}
          maxLength={maxLength}
          minLength={minLength}
          onChange={(event) => onChange(event.target.value)}
          required={required}
          type={isPasswordField && showPassword ? "text" : type}
          value={value}
        />
        {isPasswordField && (
          <button
            type="button"
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring/40 rounded"
            onClick={() => setShowPassword((prev) => !prev)}
          >
            <StorefrontIcon
              className="size-5"
              name={showPassword ? "eye-off" : "eye"}
            />
          </button>
        )}
      </div>
      {error && (
        <p className="mt-1 text-xs text-feedback-danger" id={`${id}-error`}>
          {error}
        </p>
      )}
    </div>
  );
}

export function AccountError({ children }: { children: ReactNode }) {
  return (
    <p
      className="rounded-lg bg-feedback-danger/10 p-3 text-sm text-feedback-danger"
      role="alert"
    >
      {children}
    </p>
  );
}

export const accountPrimaryButton =
  "inline-flex min-h-11 items-center justify-center rounded-xl bg-primary-container px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-primary disabled:cursor-not-allowed disabled:opacity-60";

export const accountSecondaryButton =
  "inline-flex min-h-11 items-center justify-center rounded-xl border border-border-subtle px-5 py-2.5 text-sm font-semibold text-foreground transition hover:bg-surface-container-low";
