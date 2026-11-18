"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useEffect,
  useMemo,
  useState,
  type FormEvent,
} from "react";
import { formatPrice } from "../../lib/format-price";
import { SAVED_ADDRESSES_STORAGE_KEY } from "../../lib/demo-auth";
import {
  fetchAccountData,
  type AccountAddress,
} from "../../lib/account-client";
import { saveDemoOrder, type DemoOrder } from "../../lib/demo-orders";
import { useAuth } from "../account/auth-provider";
import { catalogProducts } from "../products/product-data";
import {
  useCart,
  type CartLineItem,
  type CartProductSnapshot,
} from "../cart/cart-provider";
import {
  calculateCartSummary,
  EXPRESS_SHIPPING_FEE,
  FREE_SHIPPING_THRESHOLD,
  type ShippingMethod,
} from "../cart/cart-summary";

const steps = [
  "Contact Information",
  "Delivery Address",
  "Shipping Method",
  "Payment Method",
  "Order Review",
] as const;

type ContactDetails = {
  fullName: string;
  email: string;
  phone: string;
};

type DeliveryAddress = {
  addressLine1: string;
  addressLine2: string;
  city: string;
  state: string;
  postalCode: string;
};

type SavedAddress = DeliveryAddress & {
  id: string;
  fullName?: string;
  phone?: string | null;
  label?: string | null;
  country?: string;
};
type PaymentMethod = "cod" | "upi" | "card";
const paymentMethodValues = {
  cod: "COD",
  upi: "UPI",
  card: "CARD",
} as const;

type CheckoutErrors = Record<string, string>;

const initialAddress: DeliveryAddress = {
  addressLine1: "",
  addressLine2: "",
  city: "",
  state: "",
  postalCode: "",
};

function isSavedAddress(value: unknown): value is SavedAddress {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return false;
  }
  const address = value as Record<string, unknown>;
  return (
    typeof address.id === "string" &&
    typeof address.addressLine1 === "string" &&
    typeof address.addressLine2 === "string" &&
    typeof address.city === "string" &&
    typeof address.state === "string" &&
    typeof address.postalCode === "string"
  );
}

function toSavedAddress(address: AccountAddress): SavedAddress {
  return {
    id: address.id,
    fullName: address.fullName,
    phone: address.phone,
    label: address.label,
    addressLine1: address.addressLine1,
    addressLine2: address.addressLine2 ?? "",
    city: address.city,
    state: address.state,
    postalCode: address.postalCode,
    country: address.country,
  };
}

function getProduct(item: CartLineItem): CartProductSnapshot {
  if (item.productSnapshot) return item.productSnapshot;
  const product = catalogProducts.find((entry) => entry.id === item.productId);
  if (!product) {
    throw new Error(`Checkout item references unknown product "${item.productId}".`);
  }
  return product;
}

function getEstimatedDelivery(placedAt: Date, shippingMethod: ShippingMethod) {
  const deliveryDate = new Date(placedAt);
  let businessDays = shippingMethod === "express" ? 2 : 5;

  while (businessDays > 0) {
    deliveryDate.setUTCDate(deliveryDate.getUTCDate() + 1);
    const weekday = deliveryDate.getUTCDay();
    if (weekday !== 0 && weekday !== 6) {
      businessDays -= 1;
    }
  }

  deliveryDate.setUTCHours(18, 0, 0, 0);
  return deliveryDate.toISOString();
}

function InputField({
  id,
  label,
  value,
  onChange,
  error,
  type = "text",
  required = false,
  autoComplete,
  inputMode,
  maxLength,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  type?: "text" | "email" | "tel";
  required?: boolean;
  autoComplete?: string;
  inputMode?: "text" | "email" | "tel" | "numeric";
  maxLength?: number;
}) {
  return (
    <div className="min-w-0">
      <label
        className="mb-1.5 block text-sm font-medium text-foreground"
        htmlFor={id}
      >
        {label}
        {required && <span className="ml-1 text-feedback-danger">*</span>}
      </label>
      <input
        aria-describedby={error ? `${id}-error` : undefined}
        aria-invalid={Boolean(error)}
        autoComplete={autoComplete}
        className={`h-11 w-full rounded-lg border bg-white px-3 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-focus-ring/40 ${
          error ? "border-feedback-danger" : "border-border-subtle"
        }`}
        id={id}
        inputMode={inputMode}
        maxLength={maxLength}
        onChange={(event) => onChange(event.target.value)}
        required={required}
        type={type}
        value={value}
      />
      {error && (
        <p className="mt-1 text-xs text-feedback-danger" id={`${id}-error`}>
          {error}
        </p>
      )}
    </div>
  );
}

function StepHeading({
  number,
  title,
  description,
}: {
  number: number;
  title: string;
  description: string;
}) {
  return (
    <div className="mb-6 flex items-start gap-3">
      <span className="grid size-8 shrink-0 place-items-center rounded-full bg-primary-fixed text-sm font-bold text-primary">
        {number}
      </span>
      <div>
        <h2 className="font-display text-lg font-bold text-foreground">
          {title}
        </h2>
        <p className="mt-1 text-sm leading-5 text-text-muted">{description}</p>
      </div>
    </div>
  );
}

function CheckoutOrderSummary({
  items,
  shippingMethod,
}: {
  items: CartLineItem[];
  shippingMethod: ShippingMethod;
}) {
  const summary = calculateCartSummary(items, shippingMethod);
  const activeItems = items.filter((item) => !item.savedForLater);

  return (
    <aside className="rounded-2xl bg-surface-card p-4 shadow-sm sm:p-5 lg:sticky lg:top-40">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-display text-lg font-bold text-foreground">
          Order Summary
        </h2>
        <span className="rounded-full bg-secondary-container px-2.5 py-1 text-xs font-semibold text-secondary">
          {activeItems.reduce((count, item) => count + item.quantity, 0)} items
        </span>
      </div>

      <div className="mt-4 max-h-72 space-y-3 overflow-y-auto border-b border-border-subtle pb-4">
        {activeItems.map((item) => {
          const product = getProduct(item);
          return (
            <article className="flex gap-3" key={item.id}>
              <div className="relative size-16 shrink-0 overflow-hidden rounded-lg bg-surface-container-low">
                <Image
                  alt={product.imageAlt}
                  className="object-contain p-1"
                  fill
                  unoptimized
                  sizes="64px"
                  src={product.image}
                />
                <span className="absolute -right-0.5 -top-0.5 flex size-5 items-center justify-center rounded-full bg-foreground text-[10px] font-bold text-white">
                  {item.quantity}
                </span>
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="line-clamp-2 text-xs font-semibold leading-4 text-foreground">
                  {product.name}
                </h3>
                <p className="mt-1 truncate text-[10px] text-text-muted">
                  {item.selectedColor ? `${item.selectedColor} · ` : ""}
                  {item.selectedVariant}
                </p>
              </div>
              <span className="shrink-0 text-xs font-semibold tabular-nums text-foreground">
                {formatPrice(item.unitPrice * item.quantity)}
              </span>
            </article>
          );
        })}
      </div>

      <dl className="mt-4 space-y-3 text-sm">
        <div className="flex justify-between gap-3 text-on-surface-variant">
          <dt>Subtotal</dt>
          <dd className="tabular-nums">{formatPrice(summary.subtotal)}</dd>
        </div>
        <div className="flex justify-between gap-3 text-feedback-success">
          <dt>Product discount</dt>
          <dd className="tabular-nums">−{formatPrice(summary.discount)}</dd>
        </div>
        <div className="flex justify-between gap-3 text-on-surface-variant">
          <dt>
            {shippingMethod === "express" ? "Express shipping" : "Standard shipping"}
          </dt>
          <dd className="tabular-nums">
            {summary.shipping === 0 ? "FREE" : formatPrice(summary.shipping)}
          </dd>
        </div>
      </dl>

      <div className="mt-4 flex items-baseline justify-between gap-3 border-t border-border-subtle pt-4">
        <span className="font-semibold text-foreground">Total</span>
        <span className="font-display text-2xl font-bold tabular-nums text-primary">
          {formatPrice(summary.total)}
        </span>
      </div>
      <p className="mt-2 text-xs leading-5 text-text-muted">
        Standard delivery is free on orders of{" "}
        {formatPrice(FREE_SHIPPING_THRESHOLD)} or more.
      </p>
    </aside>
  );
}

export function CheckoutPage() {
  const router = useRouter();
  const { user, isLoaded: isAuthLoaded } = useAuth();
  const {
    items,
    isLoaded: isCartLoaded,
    cartError,
    removeItem,
    refreshCart,
  } = useCart();
  const [currentStep, setCurrentStep] = useState(0);
  const [contactOverrides, setContactOverrides] = useState<
    Partial<ContactDetails>
  >({});
  const contact: ContactDetails = {
    fullName: contactOverrides.fullName ?? user?.name ?? "",
    email: contactOverrides.email ?? user?.email ?? "",
    phone: contactOverrides.phone ?? user?.phone ?? "",
  };
  const [address, setAddress] = useState<DeliveryAddress>(initialAddress);
  const [addressData, setAddressData] = useState<{
    key: string;
    addresses: SavedAddress[];
    error: string | null;
  } | null>(null);
  const addressKey = user ? `user:${user.id}` : "guest";
  const isAuthenticated = user !== null;
  const areAddressesLoaded =
    isAuthLoaded && addressData?.key === addressKey;
  const savedAddresses = areAddressesLoaded
    ? (addressData?.addresses ?? [])
    : [];
  const addressStorageError = areAddressesLoaded
    ? (addressData?.error ?? null)
    : null;
  const [addressActionError, setAddressActionError] = useState<string | null>(
    null,
  );
  const [selectedAddressId, setSelectedAddressId] = useState("");
  const [saveAddressForLater, setSaveAddressForLater] = useState(false);
  const [isSavingAddress, setIsSavingAddress] = useState(false);
  const [shippingMethod, setShippingMethod] =
    useState<ShippingMethod>("standard");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cod");
  const [upiId, setUpiId] = useState("");
  const [errors, setErrors] = useState<CheckoutErrors>({});
  const [stepError, setStepError] = useState("");
  const [orderError, setOrderError] = useState<string | null>(null);
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);

  useEffect(() => {
    if (!isAuthLoaded) return;

    let active = true;
    async function loadAddresses() {
      try {
        let loadedAddresses: SavedAddress[];
        if (isAuthenticated) {
          const result = await fetchAccountData<{
            addresses: AccountAddress[];
          }>("/api/addresses");
          loadedAddresses = result.addresses.map(toSavedAddress);
        } else {
          const storedAddresses = window.localStorage.getItem(
            SAVED_ADDRESSES_STORAGE_KEY,
          );
          if (storedAddresses) {
            const parsedAddresses: unknown = JSON.parse(storedAddresses);
            if (
              !Array.isArray(parsedAddresses) ||
              !parsedAddresses.every(isSavedAddress)
            ) {
              throw new Error("Saved address data has an invalid format.");
            }
            loadedAddresses = parsedAddresses;
          } else {
            loadedAddresses = [];
          }
        }
        if (active) {
          setAddressData({
            key: addressKey,
            addresses: loadedAddresses,
            error: null,
          });
        }
      } catch (error) {
        if (active) {
          setAddressData({
            key: addressKey,
            addresses: [],
            error:
              error instanceof Error
                ? `Saved addresses could not be loaded: ${error.message}`
                : "Saved addresses could not be loaded.",
          });
        }
      }
    }

    void loadAddresses();
    return () => {
      active = false;
    };
  }, [isAuthLoaded, isAuthenticated, addressKey]);

  const activeItems = useMemo(
    () => items.filter((item) => !item.savedForLater),
    [items],
  );
  const standardSummary = useMemo(
    () => calculateCartSummary(items, "standard"),
    [items],
  );
  const expressSummary = useMemo(
    () => calculateCartSummary(items, "express"),
    [items],
  );
  const orderSummary =
    shippingMethod === "express" ? expressSummary : standardSummary;

  function updateContact(field: keyof ContactDetails, value: string) {
    setContactOverrides((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: "" }));
    setStepError("");
  }

  function updateAddress(field: keyof DeliveryAddress, value: string) {
    setAddress((current) => ({ ...current, [field]: value }));
    setSelectedAddressId("");
    setErrors((current) => ({ ...current, [field]: "" }));
    setStepError("");
  }

  function selectSavedAddress(addressId: string) {
    setSelectedAddressId(addressId);
    const selected = savedAddresses.find((item) => item.id === addressId);
    if (selected) {
      setAddress({
        addressLine1: selected.addressLine1,
        addressLine2: selected.addressLine2,
        city: selected.city,
        state: selected.state,
        postalCode: selected.postalCode,
      });
      setContactOverrides((current) => ({
        ...current,
        fullName: selected.fullName || current.fullName || contact.fullName,
        phone: selected.phone || current.phone || contact.phone,
      }));
      setErrors((current) => ({
        ...current,
        addressLine1: "",
        city: "",
        state: "",
        postalCode: "",
      }));
      setStepError("");
    }
  }

  async function persistCurrentAddress() {
    if (user) {
      const { address: savedAddress } = await fetchAccountData<{
        address: AccountAddress;
      }>("/api/addresses", {
        method: "POST",
        body: JSON.stringify({
          fullName: contact.fullName.trim() || user.name,
          phone: contact.phone.trim() || user.phone || undefined,
          addressLine1: address.addressLine1.trim(),
          addressLine2: address.addressLine2.trim() || undefined,
          city: address.city.trim(),
          state: address.state.trim(),
          postalCode: address.postalCode,
          country: "India",
        }),
      });
      const nextAddress = toSavedAddress(savedAddress);
      setAddressData((current) => ({
        key: addressKey,
        addresses: [
          nextAddress,
          ...(current?.key === addressKey
            ? current.addresses.filter((item) => item.id !== nextAddress.id)
            : []),
        ],
        error: null,
      }));
      setSelectedAddressId(nextAddress.id);
    } else {
      const id = JSON.stringify([
        address.addressLine1.trim(),
        address.addressLine2.trim(),
        address.city.trim(),
        address.state.trim(),
        address.postalCode,
      ]);
      const savedAddress: SavedAddress = {
        ...address,
        id,
        fullName: contact.fullName,
        phone: contact.phone,
      };
      const nextAddresses = [
        savedAddress,
        ...savedAddresses.filter((item) => item.id !== id),
      ];
      window.localStorage.setItem(
        SAVED_ADDRESSES_STORAGE_KEY,
        JSON.stringify(nextAddresses),
      );
      setAddressData({
        key: addressKey,
        addresses: nextAddresses,
        error: null,
      });
    }
  }

  function validateCurrentStep() {
    const nextErrors: CheckoutErrors = {};

    if (currentStep === 0) {
      if (contact.fullName.trim().length < 2) {
        nextErrors.fullName = "Enter your full name.";
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.email.trim())) {
        nextErrors.email = "Enter a valid email address.";
      }
      const normalizedPhone = contact.phone.replace(/[\s()-]/g, "");
      if (!/^(?:\+91)?[6-9]\d{9}$/.test(normalizedPhone)) {
        nextErrors.phone = "Enter a valid 10-digit Indian mobile number.";
      }
    } else if (currentStep === 1) {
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
    } else if (currentStep === 3 && paymentMethod === "upi") {
      if (!/^[\w.-]+@[\w.-]+$/.test(upiId.trim())) {
        nextErrors.upiId = "Enter a valid UPI ID, such as name@bank.";
      }
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setStepError("Please check the highlighted fields before continuing.");
      return false;
    }

    setStepError("");
    return true;
  }

  async function handleContinue(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAddressActionError(null);
    if (!validateCurrentStep()) {
      return;
    }

    if (currentStep === 1 && saveAddressForLater) {
      if (!areAddressesLoaded) {
        setAddressActionError("Wait for saved addresses to finish loading.");
        return;
      }
      setIsSavingAddress(true);
      try {
        await persistCurrentAddress();
      } catch (error) {
        setAddressData((current) => ({
          key: addressKey,
          addresses:
            current?.key === addressKey ? current.addresses : [],
          error:
            error instanceof Error
              ? `The address could not be saved: ${error.message}`
              : "The address could not be saved.",
        }));
      } finally {
        setIsSavingAddress(false);
      }
    }
    setCurrentStep((step) => Math.min(steps.length - 1, step + 1));
  }

  async function placeOrder() {
    if (activeItems.length === 0) {
      return;
    }
    setOrderError(null);

    if (user) {
      setIsPlacingOrder(true);
      try {
        const orderInput = {
          ...(selectedAddressId
            ? { addressId: selectedAddressId }
            : {
                address: {
                  addressLine1: address.addressLine1.trim(),
                  addressLine2: address.addressLine2.trim() || undefined,
                  city: address.city.trim(),
                  state: address.state.trim(),
                  postalCode: address.postalCode,
                  country: "India",
                },
              }),
          contactPhone: contact.phone.trim(),
          shippingMethod: shippingMethod === "express" ? "EXPRESS" : "STANDARD",
          paymentMethod: paymentMethodValues[paymentMethod],
        };
        const order = await fetchAccountData<{ reference: string }>(
          "/api/orders",
          { method: "POST", body: JSON.stringify(orderInput) },
        );
        await refreshCart();
        router.push(`/order-success?ref=${encodeURIComponent(order.reference)}`);
      } catch (error) {
        setOrderError(
          error instanceof Error ? error.message : "Your order could not be placed.",
        );
      } finally {
        setIsPlacingOrder(false);
      }
      return;
    }

    const placedAt = new Date();
    const order: DemoOrder = {
      reference: `SE-${Date.now().toString(36).toUpperCase()}-${Math.random()
        .toString(36)
        .slice(2, 8)
        .toUpperCase()}`,
      placedAt: placedAt.toISOString(),
      estimatedDelivery: getEstimatedDelivery(placedAt, shippingMethod),
      contact,
      address,
      shippingMethod,
      paymentMethod,
      items: activeItems.map((item) => {
        const product = getProduct(item);
        return {
          productId: item.productId,
          name: product.name,
          brand: product.brand,
          image: product.image,
          imageAlt: product.imageAlt,
          quantity: item.quantity,
          selectedColor: item.selectedColor,
          selectedVariant: item.selectedVariant,
          unitPrice: item.unitPrice,
          originalUnitPrice: item.originalUnitPrice,
        };
      }),
      summary: orderSummary,
    };

    try {
      saveDemoOrder(order);
    } catch (error) {
      console.error("Unable to save the ShopEase demo order.", error);
      setOrderError(
        "Your order could not be saved in this browser, so your cart is unchanged. Check browser storage and try again.",
      );
      return;
    }

    await Promise.all(activeItems.map((item) => removeItem(item.id)));
    router.push(`/order-success?ref=${encodeURIComponent(order.reference)}`);
  }

  if (!isCartLoaded) {
    return (
      <main
        aria-busy="true"
        className="mx-auto min-h-[50vh] max-w-7xl px-4 py-12 text-sm text-text-muted sm:px-6 lg:px-8"
      >
        Preparing checkout...
      </main>
    );
  }

  if (activeItems.length === 0) {
    return (
      <main className="min-h-[55vh] bg-background px-4 py-12 sm:px-6 lg:px-8">
        <section className="mx-auto max-w-xl rounded-2xl bg-surface-card p-6 text-center shadow-sm sm:p-10">
          <h1 className="font-display text-2xl font-bold text-foreground">
            Your cart is empty
          </h1>
          <p className="mt-3 text-sm leading-6 text-text-muted">
            Add an item to your cart before starting checkout.
          </p>
          <Link
            className="mt-6 inline-flex h-11 items-center justify-center rounded-xl bg-primary-container px-5 text-sm font-semibold text-white transition hover:bg-primary"
            href="/products"
          >
            Continue Shopping
          </Link>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-9 lg:px-8">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <Link
            className="text-sm font-medium text-on-surface-variant transition hover:text-primary"
            href="/cart"
          >
            ← Return to Shopping Cart
          </Link>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-feedback-success/10 px-3 py-1.5 text-xs font-semibold text-feedback-success">
            <span aria-hidden="true">✓</span>{" "}
            {user ? "Authenticated checkout" : "Guest checkout"}
          </span>
        </div>

        <nav aria-label="Checkout progress" className="mb-7">
          <ol className="grid grid-cols-5 gap-1 sm:gap-3">
            {steps.map((step, index) => {
              const isComplete = index < currentStep;
              const isCurrent = index === currentStep;
              return (
                <li className="min-w-0" key={step}>
                  <button
                    aria-current={isCurrent ? "step" : undefined}
                    className="flex w-full min-w-0 items-center gap-1.5 text-left disabled:cursor-default sm:gap-2"
                    disabled={index >= currentStep}
                    onClick={() => setCurrentStep(index)}
                    type="button"
                  >
                    <span
                      className={`grid size-7 shrink-0 place-items-center rounded-full text-xs font-bold ${
                        isCurrent
                          ? "bg-primary text-white"
                          : isComplete
                            ? "bg-feedback-success text-white"
                            : "bg-surface-container text-text-muted"
                      }`}
                    >
                      {isComplete ? "✓" : index + 1}
                    </span>
                    <span
                      className={`hidden truncate text-[10px] font-semibold sm:block sm:text-xs ${
                        isCurrent
                          ? "text-primary"
                          : isComplete
                            ? "text-foreground"
                            : "text-text-muted"
                      }`}
                    >
                      {step}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
          <div
            aria-label={`Step ${currentStep + 1} of ${steps.length}`}
            aria-valuemax={steps.length}
            aria-valuemin={1}
            aria-valuenow={currentStep + 1}
            className="mt-3 h-1.5 overflow-hidden rounded-full bg-surface-container sm:hidden"
            role="progressbar"
          >
            <div
              className="h-full rounded-full bg-primary transition-[width]"
              style={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
            />
          </div>
        </nav>

        {(cartError || addressStorageError || addressActionError) && (
          <div className="mb-5 space-y-2" role="alert">
            {cartError && (
              <p className="rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-900">
                {cartError}
              </p>
            )}
            {addressStorageError && (
              <p className="rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-900">
                {addressStorageError}
              </p>
            )}
            {addressActionError && (
              <p className="rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-900">
                {addressActionError}
              </p>
            )}
          </div>
        )}

        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(300px,0.8fr)] lg:gap-8">
          <form
            className="min-w-0"
            noValidate
            onSubmit={handleContinue}
          >
            <section className="rounded-2xl bg-surface-card p-4 shadow-sm sm:p-6">
              {currentStep === 0 && (
                <>
                  <StepHeading
                    description="We’ll use these details for order updates and delivery coordination."
                    number={1}
                    title="Contact Information"
                  />
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <InputField
                        autoComplete="name"
                        error={errors.fullName}
                        id="checkout-full-name"
                        label="Full name"
                        onChange={(value) => updateContact("fullName", value)}
                        required
                        value={contact.fullName}
                      />
                    </div>
                    <InputField
                      autoComplete="email"
                      error={errors.email}
                      id="checkout-email"
                      label="Email address"
                      onChange={(value) => updateContact("email", value)}
                      required
                      type="email"
                      value={contact.email}
                    />
                    <InputField
                      autoComplete="tel"
                      error={errors.phone}
                      id="checkout-phone"
                      inputMode="tel"
                      label="Mobile number"
                      maxLength={16}
                      onChange={(value) => updateContact("phone", value)}
                      required
                      type="tel"
                      value={contact.phone}
                    />
                  </div>
                  <p className="mt-4 text-xs leading-5 text-text-muted">
                    Enter an Indian mobile number, with or without the +91 country code.
                  </p>
                </>
              )}

              {currentStep === 1 && (
                <>
                  <StepHeading
                    description="Where should we deliver your order?"
                    number={2}
                    title="Delivery Address"
                  />
                  {savedAddresses.length > 0 && (
                    <div className="mb-5">
                      <label
                        className="mb-1.5 block text-sm font-medium text-foreground"
                        htmlFor="saved-addresses"
                      >
                        Use a saved address
                      </label>
                      <select
                        className="h-11 w-full rounded-lg border border-border-subtle bg-white px-3 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-focus-ring/40"
                        disabled={!areAddressesLoaded}
                        id="saved-addresses"
                        onChange={(event) =>
                          selectSavedAddress(event.target.value)
                        }
                        value={selectedAddressId}
                      >
                        <option value="">Enter a new address</option>
                        {savedAddresses.map((savedAddress) => (
                          <option key={savedAddress.id} value={savedAddress.id}>
                            {savedAddress.label
                              ? `${savedAddress.label} · `
                              : ""}
                            {savedAddress.addressLine1}, {savedAddress.city},{" "}
                            {savedAddress.postalCode}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <InputField
                        autoComplete="address-line1"
                        error={errors.addressLine1}
                        id="checkout-address-line1"
                        label="Address"
                        onChange={(value) =>
                          updateAddress("addressLine1", value)
                        }
                        required
                        value={address.addressLine1}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <InputField
                        autoComplete="address-line2"
                        id="checkout-address-line2"
                        label="Apartment, suite, or landmark (optional)"
                        onChange={(value) =>
                          updateAddress("addressLine2", value)
                        }
                        value={address.addressLine2}
                      />
                    </div>
                    <InputField
                      autoComplete="address-level2"
                      error={errors.city}
                      id="checkout-city"
                      label="City"
                      onChange={(value) => updateAddress("city", value)}
                      required
                      value={address.city}
                    />
                    <InputField
                      autoComplete="address-level1"
                      error={errors.state}
                      id="checkout-state"
                      label="State"
                      onChange={(value) => updateAddress("state", value)}
                      required
                      value={address.state}
                    />
                    <InputField
                      autoComplete="postal-code"
                      error={errors.postalCode}
                      id="checkout-postal-code"
                      inputMode="numeric"
                      label="PIN code"
                      maxLength={6}
                      onChange={(value) =>
                        updateAddress(
                          "postalCode",
                          value.replace(/\D/g, "").slice(0, 6),
                        )
                      }
                      required
                      value={address.postalCode}
                    />
                    <div>
                      <label
                        className="mb-1.5 block text-sm font-medium text-foreground"
                        htmlFor="checkout-country"
                      >
                        Country
                      </label>
                      <input
                        className="h-11 w-full rounded-lg border border-border-subtle bg-surface-container-low px-3 text-sm text-text-muted"
                        id="checkout-country"
                        readOnly
                        value="India"
                      />
                    </div>
                  </div>
                  <label className="mt-5 flex cursor-pointer items-start gap-2.5 text-sm text-on-surface-variant">
                    <input
                      checked={saveAddressForLater}
                      className="mt-0.5 size-4 accent-primary"
                      onChange={(event) =>
                        setSaveAddressForLater(event.target.checked)
                      }
                      type="checkbox"
                    />
                    <span>Save this address for future checkouts</span>
                  </label>
                </>
              )}

              {currentStep === 2 && (
                <>
                  <StepHeading
                    description="Choose how quickly you’d like your order delivered."
                    number={3}
                    title="Shipping Method"
                  />
                  <fieldset className="space-y-3">
                    <legend className="sr-only">Choose a shipping method</legend>
                    <label
                      className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition ${
                        shippingMethod === "standard"
                          ? "border-primary bg-primary-fixed/30 ring-1 ring-primary"
                          : "border-border-subtle hover:border-primary/50"
                      }`}
                    >
                      <input
                        checked={shippingMethod === "standard"}
                        className="mt-1 size-4 accent-primary"
                        name="shipping-method"
                        onChange={() => setShippingMethod("standard")}
                        type="radio"
                      />
                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-semibold text-foreground">
                            Standard Delivery
                          </span>
                          <span className="text-sm font-bold text-primary">
                            {standardSummary.shipping === 0
                              ? "FREE"
                              : formatPrice(standardSummary.shipping)}
                          </span>
                        </span>
                        <span className="mt-1 block text-xs leading-5 text-text-muted">
                          Arrives in 3–5 business days
                          {standardSummary.shipping === 0
                            ? ` · Free on orders of ${formatPrice(FREE_SHIPPING_THRESHOLD)} or more`
                            : ""}
                        </span>
                      </span>
                    </label>
                    <label
                      className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition ${
                        shippingMethod === "express"
                          ? "border-primary bg-primary-fixed/30 ring-1 ring-primary"
                          : "border-border-subtle hover:border-primary/50"
                      }`}
                    >
                      <input
                        checked={shippingMethod === "express"}
                        className="mt-1 size-4 accent-primary"
                        name="shipping-method"
                        onChange={() => setShippingMethod("express")}
                        type="radio"
                      />
                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-semibold text-foreground">
                            Express Delivery
                          </span>
                          <span className="text-sm font-bold text-primary">
                            {formatPrice(EXPRESS_SHIPPING_FEE)}
                          </span>
                        </span>
                        <span className="mt-1 block text-xs leading-5 text-text-muted">
                          Priority delivery in 1–2 business days
                        </span>
                      </span>
                    </label>
                  </fieldset>
                </>
              )}

              {currentStep === 3 && (
                <>
                  <StepHeading
                    description="Choose a payment option. No payment details are sent or charged in this demo."
                    number={4}
                    title="Payment Method"
                  />
                  <fieldset className="space-y-3">
                    <legend className="sr-only">Choose a payment method</legend>
                    <label
                      className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition ${
                        paymentMethod === "cod"
                          ? "border-primary bg-primary-fixed/30 ring-1 ring-primary"
                          : "border-border-subtle hover:border-primary/50"
                      }`}
                    >
                      <input
                        checked={paymentMethod === "cod"}
                        className="mt-1 size-4 accent-primary"
                        name="payment-method"
                        onChange={() => setPaymentMethod("cod")}
                        type="radio"
                      />
                      <span>
                        <span className="block font-semibold text-foreground">
                          Cash on Delivery
                        </span>
                        <span className="mt-1 block text-xs leading-5 text-text-muted">
                          Pay the delivery partner when your order arrives.
                        </span>
                      </span>
                    </label>
                    <label
                      className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition ${
                        paymentMethod === "upi"
                          ? "border-primary bg-primary-fixed/30 ring-1 ring-primary"
                          : "border-border-subtle hover:border-primary/50"
                      }`}
                    >
                      <input
                        checked={paymentMethod === "upi"}
                        className="mt-1 size-4 accent-primary"
                        name="payment-method"
                        onChange={() => setPaymentMethod("upi")}
                        type="radio"
                      />
                      <span>
                        <span className="block font-semibold text-foreground">
                          UPI
                        </span>
                        <span className="mt-1 block text-xs leading-5 text-text-muted">
                          Demo selection only; no UPI app will be opened.
                        </span>
                      </span>
                    </label>
                    {paymentMethod === "upi" && (
                      <div className="pl-7">
                        <InputField
                          error={errors.upiId}
                          id="checkout-upi-id"
                          label="UPI ID"
                          onChange={(value) => {
                            setUpiId(value);
                            setErrors((current) => ({
                              ...current,
                              upiId: "",
                            }));
                            setStepError("");
                          }}
                          required
                          value={upiId}
                        />
                      </div>
                    )}
                    <label
                      className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition ${
                        paymentMethod === "card"
                          ? "border-primary bg-primary-fixed/30 ring-1 ring-primary"
                          : "border-border-subtle hover:border-primary/50"
                      }`}
                    >
                      <input
                        checked={paymentMethod === "card"}
                        className="mt-1 size-4 accent-primary"
                        name="payment-method"
                        onChange={() => setPaymentMethod("card")}
                        type="radio"
                      />
                      <span>
                        <span className="block font-semibold text-foreground">
                          Debit / Credit Card
                        </span>
                        <span className="mt-1 block text-xs leading-5 text-text-muted">
                          Demo selection only; card details are not requested or stored.
                        </span>
                      </span>
                    </label>
                  </fieldset>
                </>
              )}

              {currentStep === 4 && (
                <>
                  <StepHeading
                    description={
                      user
                        ? "Check your contact, delivery, shipping, and payment details before placing your order."
                        : "Check your contact, delivery, shipping, and payment details before placing this demo order."
                    }
                    number={5}
                    title="Order Review"
                  />
                  <div className="space-y-4">
                    <ReviewSection
                      title="Contact Information"
                      onEdit={() => setCurrentStep(0)}
                    >
                      <p>{contact.fullName}</p>
                      <p>{contact.email}</p>
                      <p>{contact.phone}</p>
                    </ReviewSection>
                    <ReviewSection
                      title="Delivery Address"
                      onEdit={() => setCurrentStep(1)}
                    >
                      <p>{contact.fullName}</p>
                      <p>{address.addressLine1}</p>
                      {address.addressLine2 && <p>{address.addressLine2}</p>}
                      <p>
                        {address.city}, {address.state} {address.postalCode}
                      </p>
                      <p>India</p>
                    </ReviewSection>
                    <ReviewSection
                      title="Shipping Method"
                      onEdit={() => setCurrentStep(2)}
                    >
                      <p>
                        {shippingMethod === "express"
                          ? "Express Delivery"
                          : "Standard Delivery"}
                      </p>
                      <p>
                        {orderSummary.shipping === 0
                          ? "Free"
                          : formatPrice(orderSummary.shipping)}
                      </p>
                    </ReviewSection>
                    <ReviewSection
                      title="Payment Method"
                      onEdit={() => setCurrentStep(3)}
                    >
                      <p>
                        {paymentMethod === "cod"
                          ? "Cash on Delivery"
                          : paymentMethod === "upi"
                            ? `UPI${upiId ? ` · ${upiId}` : ""}`
                            : "Debit / Credit Card"}
                      </p>
                      <p className="text-text-muted">
                        Demo only — no payment will be processed.
                      </p>
                    </ReviewSection>
                  </div>
                </>
              )}

              {(stepError || orderError) && (
                <p
                  className="mt-5 rounded-lg bg-feedback-danger/10 px-3 py-2 text-sm text-feedback-danger"
                  role="alert"
                >
                  {orderError || stepError}
                </p>
              )}

              <div className="mt-7 flex flex-col-reverse gap-3 border-t border-border-subtle pt-5 sm:flex-row sm:justify-between">
                <button
                  className="h-11 rounded-xl border border-border-subtle px-5 text-sm font-semibold text-on-surface-variant transition hover:bg-surface-container-low disabled:cursor-not-allowed disabled:opacity-40"
                  disabled={currentStep === 0}
                  onClick={() => {
                    setCurrentStep((step) => Math.max(0, step - 1));
                    setStepError("");
                  }}
                  type="button"
                >
                  Previous
                </button>
                {currentStep < steps.length - 1 ? (
                  <button
                    className="h-11 rounded-xl bg-primary-container px-6 text-sm font-semibold text-white shadow-sm transition hover:bg-primary"
                    disabled={
                      isSavingAddress ||
                      (currentStep === 1 && !areAddressesLoaded)
                    }
                    type="submit"
                  >
                    {isSavingAddress ? "Saving address..." : "Continue"}
                  </button>
                ) : (
                  <button
                    className="h-11 rounded-xl bg-primary-container px-6 text-sm font-semibold text-white shadow-sm transition hover:bg-primary"
                    disabled={isPlacingOrder}
                    onClick={() => void placeOrder()}
                    type="button"
                  >
                    {isPlacingOrder
                      ? "Placing order..."
                      : `Place Order · ${formatPrice(orderSummary.total)}`}
                  </button>
                )}
              </div>
            </section>
          </form>

          <CheckoutOrderSummary
            items={items}
            shippingMethod={shippingMethod}
          />
        </div>
      </div>
    </main>
  );
}

function ReviewSection({
  title,
  onEdit,
  children,
}: {
  title: string;
  onEdit: () => void;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-xl bg-surface-container-low p-4">
      <div className="mb-2 flex items-center justify-between gap-3">
        <h3 className="text-sm font-bold text-foreground">{title}</h3>
        <button
          className="text-xs font-semibold text-primary hover:underline"
          onClick={onEdit}
          type="button"
        >
          Edit
        </button>
      </div>
      <div className="space-y-1 break-words text-sm leading-5 text-on-surface-variant">
        {children}
      </div>
    </section>
  );
}
