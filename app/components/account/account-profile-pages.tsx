"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import {
  fetchAccountData,
  type AccountAddress,
  type AccountProfileInput,
} from "../../lib/account-client";
import { isValidEmail, isValidIndianPhone } from "../../lib/demo-auth";
import {
  AccountError,
  AccountField,
  AccountPageShell,
  accountPrimaryButton,
  accountSecondaryButton,
} from "./account-form";
import { useAuth } from "./auth-provider";

function SignedOutNotice() {
  return (
    <section className="rounded-2xl bg-surface-card p-6 text-center shadow-sm sm:p-9">
      <h2 className="font-display text-xl font-bold text-foreground">
        Sign in to view your account
      </h2>
      <p className="mt-2 text-sm leading-6 text-text-muted">
        Sign in to manage your profile and saved delivery addresses.
      </p>
      <div className="mt-5 flex flex-wrap justify-center gap-3">
        <Link className={accountPrimaryButton} href="/login">
          Login
        </Link>
        <Link className={accountSecondaryButton} href="/signup">
          Sign Up
        </Link>
      </div>
    </section>
  );
}

export function AccountProfilePage() {
  const router = useRouter();
  const { user, isLoaded, loadError, logout, reload } = useAuth();
  const [logoutError, setLogoutError] = useState("");
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  async function signOut() {
    setIsLoggingOut(true);
    try {
      await logout();
      setLogoutError("");
      router.replace("/login");
      router.refresh();
    } catch (error) {
      setLogoutError(
        error instanceof Error
          ? error.message
          : "You could not be signed out. Please try again.",
      );
    } finally {
      setIsLoggingOut(false);
    }
  }

  return (
    <AccountPageShell
      description="Manage the profile and addresses saved to your account."
      eyebrow="Your account"
      title="My Profile"
    >
      {!isLoaded ? (
        <p aria-busy="true" className="text-sm text-text-muted">
          Loading your account...
        </p>
      ) : loadError && !user ? (
        <div className="space-y-3">
          <AccountError>{loadError}</AccountError>
          <button
            className={accountSecondaryButton}
            onClick={() => void reload().catch(() => {})}
            type="button"
          >
            Retry
          </button>
        </div>
      ) : !user ? (
        <SignedOutNotice />
      ) : (
        <div className="space-y-5">
          {logoutError && <AccountError>{logoutError}</AccountError>}

          <section className="rounded-2xl bg-surface-card p-5 shadow-sm sm:p-7">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-text-muted">
                  Profile information
                </p>
                <h2 className="mt-1 font-display text-xl font-bold text-foreground">
                  {user.name}
                </h2>
                <dl className="mt-4 space-y-3 text-sm">
                  <div>
                    <dt className="text-xs text-text-muted">Email address</dt>
                    <dd className="mt-0.5 break-all font-medium text-foreground">
                      {user.email}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-text-muted">Mobile number</dt>
                    <dd className="mt-0.5 font-medium text-foreground">
                      {user.phone || "Not added"}
                    </dd>
                  </div>
                </dl>
              </div>
              <Link className={accountSecondaryButton} href="/account/edit">
                Edit Profile
              </Link>
            </div>
          </section>

          <section className="grid gap-3 sm:grid-cols-2">
            <Link
              className="rounded-2xl bg-surface-card p-5 shadow-sm transition hover:shadow-md"
              href="/account/addresses"
            >
              <h2 className="font-display font-bold text-foreground">
                Saved Addresses
              </h2>
              <p className="mt-1 text-sm text-text-muted">
                View or add delivery addresses used at checkout.
              </p>
              <span className="mt-3 inline-block text-sm font-semibold text-primary">
                Manage addresses →
              </span>
            </Link>
            <Link
              className="rounded-2xl bg-surface-card p-5 shadow-sm transition hover:shadow-md"
              href="/orders"
            >
              <h2 className="font-display font-bold text-foreground">
                My Orders
              </h2>
              <p className="mt-1 text-sm text-text-muted">
                Review orders, tracking, and local notifications.
              </p>
              <span className="mt-3 inline-block text-sm font-semibold text-primary">
                View order history →
              </span>
            </Link>
          </section>

          <section className="flex flex-col gap-3 rounded-2xl border border-border-subtle bg-surface-card p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-semibold text-foreground">Sign out</h2>
              <p className="mt-1 text-sm text-text-muted">
                This signs you out and revokes your current session.
              </p>
            </div>
            <button
              className="inline-flex min-h-11 items-center justify-center rounded-xl border border-feedback-danger/30 px-5 py-2.5 text-sm font-semibold text-feedback-danger transition hover:bg-feedback-danger/5"
              onClick={signOut}
              disabled={isLoggingOut}
              type="button"
            >
              {isLoggingOut ? "Signing out..." : "Logout"}
            </button>
          </section>
        </div>
      )}
    </AccountPageShell>
  );
}

export function EditProfilePage() {
  const { user, isLoaded, loadError, updateProfile, reload } = useAuth();
  const [editedForm, setEditedForm] = useState<AccountProfileInput | null>(null);
  const form = editedForm ?? {
    name: user?.name ?? "",
    email: user?.email ?? "",
    phone: user?.phone ?? "",
  };
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [savedMessage, setSavedMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  function updateForm(field: keyof AccountProfileInput, value: string) {
    setEditedForm((current) => ({
      ...(current ?? {
        name: user?.name ?? "",
        email: user?.email ?? "",
        phone: user?.phone ?? "",
      }),
      [field]: value,
    }));
  }

  async function submitProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (form.name.trim().length < 2) {
      nextErrors.name = "Enter your full name.";
    }
    if (!isValidEmail(form.email)) {
      nextErrors.email = "Enter a valid email address.";
    }
    if (form.phone && !isValidIndianPhone(form.phone)) {
      nextErrors.phone = "Enter a valid 10-digit Indian mobile number.";
    }
    setErrors(nextErrors);
    setFormError("");
    setSavedMessage("");
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setIsSaving(true);
    try {
      await updateProfile({
        ...form,
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
      });
      setEditedForm(null);
      setSavedMessage("Your profile was updated.");
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "Your profile could not be updated.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <AccountPageShell
      description="Update the profile information saved to your ShopEase account."
      eyebrow="Your account"
      title="Edit Profile"
    >
      {!isLoaded ? (
        <p aria-busy="true" className="text-sm text-text-muted">
          Loading your account...
        </p>
      ) : loadError && !user ? (
        <div className="space-y-3">
          <AccountError>{loadError}</AccountError>
          <button
            className={accountSecondaryButton}
            onClick={() => void reload().catch(() => {})}
            type="button"
          >
            Retry
          </button>
        </div>
      ) : !user ? (
        <SignedOutNotice />
      ) : (
        <div className="space-y-5 rounded-2xl bg-surface-card p-5 shadow-sm sm:p-7">
          {formError && <AccountError>{formError}</AccountError>}
          {savedMessage && (
            <p
              className="rounded-lg bg-feedback-success/10 p-3 text-sm text-feedback-success"
              role="status"
            >
              {savedMessage}
            </p>
          )}
          <form className="space-y-4" onSubmit={submitProfile}>
            <AccountField
              autoComplete="name"
              error={errors.name}
              id="profile-name"
              label="Full name"
              onChange={(value) => updateForm("name", value)}
              required
              value={form.name}
            />
            <AccountField
              autoComplete="email"
              error={errors.email}
              id="profile-email"
              label="Email address"
              onChange={(value) => updateForm("email", value)}
              required
              type="email"
              value={form.email}
            />
            <AccountField
              autoComplete="tel"
              error={errors.phone}
              id="profile-phone"
              inputMode="tel"
              label="Mobile number (optional)"
              maxLength={14}
              onChange={(value) => updateForm("phone", value)}
              type="tel"
              value={form.phone}
            />
            <div className="flex flex-wrap gap-3 pt-1">
              <button
                className={accountPrimaryButton}
                disabled={isSaving}
                type="submit"
              >
                {isSaving ? "Saving..." : "Save Profile"}
              </button>
              <Link className={accountSecondaryButton} href="/account">
                Cancel
              </Link>
            </div>
          </form>
        </div>
      )}
    </AccountPageShell>
  );
}

const initialAddress = {
  addressLine1: "",
  addressLine2: "",
  city: "",
  state: "",
  postalCode: "",
};

export function SavedAddressesPage() {
  const { user, isLoaded, loadError: authError, reload } = useAuth();
  const [addresses, setAddresses] = useState<AccountAddress[]>([]);
  const [address, setAddress] = useState(initialAddress);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loadError, setLoadError] = useState("");
  const [saveError, setSaveError] = useState("");
  const [savedMessage, setSavedMessage] = useState("");
  const [areAddressesLoaded, setAreAddressesLoaded] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [deletingAddressId, setDeletingAddressId] = useState<string | null>(
    null,
  );
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    if (!isLoaded || !user) {
      return;
    }

    let active = true;
    void fetchAccountData<{ addresses: AccountAddress[] }>("/api/addresses")
      .then(({ addresses: loadedAddresses }) => {
        if (active) setAddresses(loadedAddresses);
      })
      .catch((error: unknown) => {
        if (active) {
          setLoadError(
            error instanceof Error
              ? error.message
              : "Saved addresses could not be loaded.",
          );
        }
      })
      .finally(() => {
        if (active) setAreAddressesLoaded(true);
      });

    return () => {
      active = false;
    };
  }, [isLoaded, reloadCount, user]);

  async function submitAddress(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user) {
      setSaveError("Sign in to save an address to your account.");
      return;
    }

    const nextErrors: Record<string, string> = {};
    if (address.addressLine1.trim().length < 5) {
      nextErrors.addressLine1 = "Enter a complete street address.";
    }
    if (address.city.trim().length < 2) {
      nextErrors.city = "Enter your city.";
    }
    if (address.state.trim().length < 2) {
      nextErrors.state = "Enter your state.";
    }
    if (!/^[1-9]\d{5}$/.test(address.postalCode)) {
      nextErrors.postalCode = "Enter a valid 6-digit PIN code.";
    }
    setErrors(nextErrors);
    setSaveError("");
    setSavedMessage("");
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setIsSaving(true);
    try {
      const { address: savedAddress } = await fetchAccountData<{
        address: AccountAddress;
      }>("/api/addresses", {
        method: "POST",
        body: JSON.stringify({
          fullName: user.name,
          phone: user.phone ?? undefined,
          addressLine1: address.addressLine1.trim(),
          addressLine2: address.addressLine2.trim() || undefined,
          city: address.city.trim(),
          state: address.state.trim(),
          postalCode: address.postalCode,
          country: "India",
        }),
      });
      setAddresses((current) => [savedAddress, ...current]);
      setAddress(initialAddress);
      setSavedMessage("Address saved and available at checkout.");
    } catch (error) {
      setSaveError(
        error instanceof Error
          ? error.message
          : "This address could not be saved.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function removeAddress(addressId: string) {
    setDeletingAddressId(addressId);
    setSaveError("");
    try {
      await fetchAccountData<{ success: boolean }>(
        `/api/addresses/${encodeURIComponent(addressId)}`,
        { method: "DELETE" },
      );
      setAddresses((current) =>
        current.filter((item) => item.id !== addressId),
      );
    } catch (error) {
      setSaveError(
        error instanceof Error
          ? error.message
          : "This address could not be removed.",
      );
    } finally {
      setDeletingAddressId(null);
    }
  }

  return (
    <AccountPageShell
      description="Manage delivery addresses saved to your ShopEase account."
      eyebrow="Your account"
      title="Saved Addresses"
      widthClass="max-w-4xl"
    >
      {!isLoaded || (user && !areAddressesLoaded) ? (
        <p aria-busy="true" className="text-sm text-text-muted">
          Loading your saved addresses...
        </p>
      ) : authError && !user ? (
        <div className="space-y-3">
          <AccountError>{authError}</AccountError>
          <button
            className={accountSecondaryButton}
            onClick={() => void reload().catch(() => {})}
            type="button"
          >
            Retry
          </button>
        </div>
      ) : !user ? (
        <SignedOutNotice />
      ) : (
        <div className="space-y-6">
          {loadError && <AccountError>{loadError}</AccountError>}
          {saveError && <AccountError>{saveError}</AccountError>}
          {savedMessage && (
            <p
              className="rounded-lg bg-feedback-success/10 p-3 text-sm text-feedback-success"
              role="status"
            >
              {savedMessage}
            </p>
          )}

          <section className="rounded-2xl bg-surface-card p-5 shadow-sm sm:p-6">
            <h2 className="font-display text-lg font-bold text-foreground">
              Your delivery addresses
            </h2>
            {addresses.length === 0 ? (
              <p className="mt-3 rounded-xl bg-surface-container-low p-4 text-sm text-text-muted">
                No saved addresses yet. Add one below or save an address during checkout.
              </p>
            ) : (
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {addresses.map((savedAddress) => (
                  <li
                    className="flex items-start justify-between gap-3 rounded-xl border border-border-subtle p-4"
                    key={savedAddress.id}
                  >
                    <address className="min-w-0 space-y-1 text-sm not-italic leading-5 text-on-surface-variant">
                      {savedAddress.label && (
                        <p className="font-semibold text-primary">
                          {savedAddress.label}
                        </p>
                      )}
                      <p className="font-semibold text-foreground">
                        {savedAddress.addressLine1}
                      </p>
                      {savedAddress.addressLine2 && (
                        <p>{savedAddress.addressLine2}</p>
                      )}
                      <p>
                        {savedAddress.city}, {savedAddress.state}
                      </p>
                      <p>{savedAddress.postalCode}, India</p>
                    </address>
                    <button
                      aria-label={`Remove address at ${savedAddress.addressLine1}`}
                      className="shrink-0 rounded-lg px-2 py-1 text-xs font-semibold text-feedback-danger hover:bg-feedback-danger/5"
                      disabled={deletingAddressId === savedAddress.id}
                      onClick={() => void removeAddress(savedAddress.id)}
                      type="button"
                    >
                      {deletingAddressId === savedAddress.id
                        ? "Removing..."
                        : "Remove"}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="rounded-2xl bg-surface-card p-5 shadow-sm sm:p-6">
              <h2 className="font-display text-lg font-bold text-foreground">
                Add an address
              </h2>
              <form className="mt-4 space-y-4" onSubmit={submitAddress}>
                <AccountField
                  autoComplete="address-line1"
                  error={errors.addressLine1}
                  id="address-line1"
                  label="Address"
                  onChange={(addressLine1) =>
                    setAddress((current) => ({ ...current, addressLine1 }))
                  }
                  required
                  value={address.addressLine1}
                />
                <AccountField
                  autoComplete="address-line2"
                  id="address-line2"
                  label="Apartment, suite, or landmark (optional)"
                  onChange={(addressLine2) =>
                    setAddress((current) => ({ ...current, addressLine2 }))
                  }
                  value={address.addressLine2}
                />
                <div className="grid gap-4 sm:grid-cols-3">
                  <AccountField
                    autoComplete="address-level2"
                    error={errors.city}
                    id="address-city"
                    label="City"
                    onChange={(city) =>
                      setAddress((current) => ({ ...current, city }))
                    }
                    required
                    value={address.city}
                  />
                  <AccountField
                    autoComplete="address-level1"
                    error={errors.state}
                    id="address-state"
                    label="State"
                    onChange={(state) =>
                      setAddress((current) => ({ ...current, state }))
                    }
                    required
                    value={address.state}
                  />
                  <AccountField
                    autoComplete="postal-code"
                    error={errors.postalCode}
                    id="address-postal-code"
                    inputMode="numeric"
                    label="PIN code"
                    maxLength={6}
                    onChange={(postalCode) =>
                      setAddress((current) => ({
                        ...current,
                        postalCode: postalCode.replace(/\D/g, "").slice(0, 6),
                      }))
                    }
                    required
                    value={address.postalCode}
                  />
                </div>
                <button
                  className={accountPrimaryButton}
                  disabled={isSaving}
                  type="submit"
                >
                  {isSaving ? "Saving..." : "Save Address"}
                </button>
              </form>
          </section>

          <Link className={accountSecondaryButton} href="/account">
            Back to My Profile
          </Link>
          {loadError && (
            <button
              className={accountSecondaryButton}
              onClick={() => {
                setAreAddressesLoaded(false);
                setLoadError("");
                setReloadCount((count) => count + 1);
              }}
              type="button"
            >
              Retry loading addresses
            </button>
          )}
        </div>
      )}
    </AccountPageShell>
  );
}
