"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import {
  AccountError,
  AccountField,
  AccountPageShell,
  accountPrimaryButton,
  accountSecondaryButton,
  DemoAuthNotice,
} from "./account-form";
import { useAuth } from "./auth-provider";
import { isValidEmail, isValidIndianPhone } from "../../lib/demo-auth";

type AuthErrors = Record<string, string>;

function getPostLoginPath() {
  const candidate = new URLSearchParams(window.location.search).get("next");
  if (!candidate || !candidate.startsWith("/") || candidate.startsWith("//")) {
    return "/account";
  }

  try {
    const destination = new URL(candidate, window.location.origin);
    if (destination.origin !== window.location.origin) return "/account";
    return `${destination.pathname}${destination.search}${destination.hash}`;
  } catch {
    return "/account";
  }
}

function getErrorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}

export function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<AuthErrors>({});
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function submitLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors: AuthErrors = {};
    if (!isValidEmail(email)) {
      nextErrors.email = "Enter a valid email address.";
    }
    if (!password) {
      nextErrors.password = "Enter your password.";
    }
    setErrors(nextErrors);
    setFormError("");
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setIsSubmitting(true);
    try {
      await login({ email: email.trim(), password });
      router.replace(getPostLoginPath());
      router.refresh();
    } catch (error) {
      setFormError(getErrorMessage(error, "Unable to sign in. Try again."));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AccountPageShell
      description="Sign in to securely access your ShopEase account."
      eyebrow="Welcome back"
      title="Login"
      widthClass="max-w-lg"
    >
      <div className="space-y-5 rounded-2xl bg-surface-card p-5 shadow-sm sm:p-7">
        {formError && <AccountError>{formError}</AccountError>}
        <form className="space-y-4" onSubmit={submitLogin}>
          <AccountField
            autoComplete="email"
            error={errors.email}
            id="login-email"
            label="Email address"
            onChange={setEmail}
            required
            type="email"
            value={email}
          />
          <AccountField
            autoComplete="current-password"
            error={errors.password}
            id="login-password"
            label="Password"
            maxLength={128}
            onChange={setPassword}
            required
            type="password"
            value={password}
          />
          <div className="flex justify-end">
            <Link
              className="text-sm font-semibold text-primary hover:underline"
              href="/forgot-password"
            >
              Forgot password?
            </Link>
          </div>
          <button
            className={`${accountPrimaryButton} w-full`}
            disabled={isSubmitting}
            type="submit"
          >
            {isSubmitting ? "Signing in..." : "Sign in"}
          </button>
        </form>
        <p className="text-center text-sm text-text-muted">
          New to ShopEase?{" "}
          <Link
            className="font-semibold text-primary hover:underline"
            href="/signup"
          >
            Create an account
          </Link>
        </p>
        <Link
          className={`${accountSecondaryButton} w-full`}
          href="/"
        >
          Continue shopping
        </Link>
      </div>
    </AccountPageShell>
  );
}

export function SignUpPage() {
  const router = useRouter();
  const { signUp } = useAuth();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState<AuthErrors>({});
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function submitSignUp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors: AuthErrors = {};
    if (fullName.trim().length < 2) {
      nextErrors.fullName = "Enter your full name.";
    }
    if (!isValidEmail(email)) {
      nextErrors.email = "Enter a valid email address.";
    }
    if (phone && !isValidIndianPhone(phone)) {
      nextErrors.phone = "Enter a valid 10-digit Indian mobile number.";
    }
    if (password.length < 8) {
      nextErrors.password = "Password must be at least 8 characters.";
    }
    if (password !== confirmPassword) {
      nextErrors.confirmPassword = "The passwords do not match.";
    }
    setErrors(nextErrors);
    setFormError("");
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setIsSubmitting(true);
    try {
      await signUp({
        name: fullName.trim(),
        email: email.trim(),
        phone: phone.trim() || undefined,
        password,
      });
      router.replace(getPostLoginPath());
      router.refresh();
    } catch (error) {
      setFormError(getErrorMessage(error, "Unable to create your account."));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AccountPageShell
      description="Create your ShopEase account to manage your profile and orders."
      eyebrow="Join ShopEase"
      title="Create your account"
      widthClass="max-w-xl"
    >
      <div className="space-y-5 rounded-2xl bg-surface-card p-5 shadow-sm sm:p-7">
        {formError && <AccountError>{formError}</AccountError>}
        <form className="space-y-4" onSubmit={submitSignUp}>
          <AccountField
            autoComplete="name"
            error={errors.fullName}
            id="signup-name"
            label="Full name"
            onChange={setFullName}
            required
            value={fullName}
          />
          <AccountField
            autoComplete="email"
            error={errors.email}
            id="signup-email"
            label="Email address"
            onChange={setEmail}
            required
            type="email"
            value={email}
          />
          <AccountField
            autoComplete="tel"
            error={errors.phone}
            id="signup-phone"
            inputMode="tel"
            label="Mobile number (optional)"
            maxLength={14}
            onChange={setPhone}
            type="tel"
            value={phone}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <AccountField
              autoComplete="new-password"
              error={errors.password}
              id="signup-password"
              label="Password"
              maxLength={128}
              minLength={8}
              onChange={setPassword}
              required
              type="password"
              value={password}
            />
            <AccountField
              autoComplete="new-password"
              error={errors.confirmPassword}
              id="signup-confirm-password"
              label="Confirm password"
              maxLength={128}
              minLength={8}
              onChange={setConfirmPassword}
              required
              type="password"
              value={confirmPassword}
            />
          </div>
          <button
            className={`${accountPrimaryButton} w-full`}
            disabled={isSubmitting}
            type="submit"
          >
            {isSubmitting ? "Creating account..." : "Create account"}
          </button>
        </form>
        <p className="text-center text-sm text-text-muted">
          Already have an account?{" "}
          <Link className="font-semibold text-primary hover:underline" href="/login">
            Login
          </Link>
        </p>
      </div>
    </AccountPageShell>
  );
}

export function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  function submitResetRequest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    if (!isValidEmail(email)) {
      setError("Enter a valid email address.");
      return;
    }
    setError("");
    setMessage(
      "Password reset is not connected in this frontend demo. No email was sent.",
    );
  }

  return (
    <AccountPageShell
      description="Check whether password reset is available for this demo profile."
      eyebrow="Account help"
      title="Forgot password?"
      widthClass="max-w-lg"
    >
      <div className="space-y-5 rounded-2xl bg-surface-card p-5 shadow-sm sm:p-7">
        <DemoAuthNotice details="Password reset is not connected and no email will be sent." />
        {message && (
          <p
            className="rounded-lg bg-feedback-success/10 p-3 text-sm text-feedback-success"
            role="status"
          >
            {message}
          </p>
        )}
        <form className="space-y-4" onSubmit={submitResetRequest}>
          <AccountField
            autoComplete="email"
            error={error}
            id="forgot-email"
            label="Email address"
            onChange={setEmail}
            required
            type="email"
            value={email}
          />
          <button className={`${accountPrimaryButton} w-full`} type="submit">
            Check reset availability
          </button>
        </form>
        <Link
          className={`${accountSecondaryButton} w-full`}
          href="/login"
        >
          Back to login
        </Link>
      </div>
    </AccountPageShell>
  );
}
