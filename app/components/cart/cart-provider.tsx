"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { fetchAccountData } from "../../lib/account-client";
import { useAuth } from "../account/auth-provider";
import type { ListingProduct } from "../products/product-data";

const MAX_CART_QUANTITY = 99;

function normalizeQuantity(quantity: number) {
  if (!Number.isFinite(quantity)) {
    return 1;
  }
  return Math.min(MAX_CART_QUANTITY, Math.max(1, Math.floor(quantity)));
}

export type CartLineItem = {
  id: string;
  productId: string;
  productSnapshot?: CartProductSnapshot;
  quantity: number;
  selectedColor?: string;
  selectedVariant: string;
  unitPrice: number;
  originalUnitPrice?: number;
  savedForLater: boolean;
};

export type CartProductSnapshot = Pick<
  ListingProduct,
  "name" | "brand" | "image" | "imageAlt" | "category"
>;

type CartItemOptions = {
  color?: string;
  variant?: string;
  price?: number;
  originalPrice?: number;
};

type ApiCart = {
  items: {
    id: string;
    productSlug: string;
    quantity: number;
    selectedColor: string | null;
    selectedVariant: string;
    unitPrice: number;
    originalUnitPrice: number | null;
    savedForLater: boolean;
    product: {
      name: string;
      brand: string;
      category: { name: string };
      images: { url: string; altText: string }[];
    };
  }[];
};

type CartContextValue = {
  items: CartLineItem[];
  itemCount: number;
  isLoaded: boolean;
  cartError: string | null;
  addItem: (
    product: ListingProduct,
    quantity?: number,
    options?: CartItemOptions,
  ) => Promise<string | null>;
  setQuantity: (itemId: string, quantity: number) => Promise<void>;
  setSavedForLater: (itemId: string, saved: boolean) => Promise<void>;
  removeItem: (itemId: string) => Promise<void>;
  refreshCart: () => Promise<boolean>;
  clearCart: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

function getErrorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}

function toCartItems(cart: ApiCart): CartLineItem[] {
  return cart.items.map((item) => {
    const primaryImage = item.product.images[0];
    return {
      id: item.id,
      productId: item.productSlug,
      productSnapshot: {
        name: item.product.name,
        brand: item.product.brand,
        image: primaryImage?.url ?? "",
        imageAlt: primaryImage?.altText ?? item.product.name,
        category: item.product.category.name,
      },
      quantity: item.quantity,
      selectedColor: item.selectedColor ?? undefined,
      selectedVariant: item.selectedVariant,
      unitPrice: item.unitPrice,
      originalUnitPrice: item.originalUnitPrice ?? undefined,
      savedForLater: item.savedForLater,
    };
  });
}

export function CartProvider({ children }: { children: ReactNode }) {
  const { user, isLoaded: isAuthLoaded } = useAuth();
  const [items, setItems] = useState<CartLineItem[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [cartError, setCartError] = useState<string | null>(null);
  const itemsRef = useRef(items);
  const lastUserId = useRef<string | null>(null);
  const [itemsOwnerId, setItemsOwnerId] = useState<string | null>(null);
  const currentUserId = user?.id ?? null;

  const replaceItems = useCallback((nextItems: CartLineItem[]) => {
    itemsRef.current = nextItems;
    setItems(nextItems);
  }, []);

  const loadDatabaseCart = useCallback(async () => {
    const cart = await fetchAccountData<ApiCart>("/api/cart");
    replaceItems(toCartItems(cart));
  }, [replaceItems]);

  useEffect(() => {
    if (!isAuthLoaded) return;

    const nextUserId = user?.id ?? null;
    const previousUserId = lastUserId.current;
    if (nextUserId === previousUserId) {
      if (nextUserId === null) {
        let active = true;
        void Promise.resolve().then(() => {
          if (active) {
            setItemsOwnerId(null);
            setIsLoaded(true);
          }
        });
        return () => {
          active = false;
        };
      }
      return;
    }

    lastUserId.current = nextUserId;
    setCartError(null);
    if (nextUserId === null) {
      let active = true;
      void Promise.resolve().then(() => {
        if (active) {
          if (previousUserId !== null) replaceItems([]);
          setItemsOwnerId(null);
          setIsLoaded(true);
        }
      });
      return () => {
        active = false;
      };
    }

    const guestItems = previousUserId === null ? itemsRef.current : [];

    let active = true;
    async function loadForUser() {
      let transferError: string | null = null;
      for (const item of guestItems) {
        try {
          const cart = await fetchAccountData<ApiCart>("/api/cart", {
            method: "POST",
            body: JSON.stringify({
              productSlug: item.productId,
              quantity: item.quantity,
              selectedColor: item.selectedColor,
              selectedVariant: item.selectedVariant,
            }),
          });
          if (item.savedForLater) {
            const transferredItem = cart.items.find(
              (cartItem) =>
                cartItem.productSlug === item.productId &&
                cartItem.selectedColor === (item.selectedColor ?? null) &&
                cartItem.selectedVariant === item.selectedVariant,
            );
            if (!transferredItem) {
              throw new Error("A saved cart item could not be matched.");
            }
            await fetchAccountData<ApiCart>(
              `/api/cart/items/${encodeURIComponent(transferredItem.id)}`,
              {
                method: "PATCH",
                body: JSON.stringify({ savedForLater: true }),
              },
            );
          }
        } catch (error) {
          transferError = `Some guest cart items could not be added to your account: ${getErrorMessage(error, "Cart transfer failed.")}`;
          break;
        }
      }

      try {
        const cart = await fetchAccountData<ApiCart>("/api/cart");
        if (active) {
          replaceItems(toCartItems(cart));
          setCartError(transferError);
        }
      } catch (error) {
        if (active) {
          replaceItems([]);
          setCartError(
            transferError
              ? `${transferError} Your saved cart could not be loaded: ${getErrorMessage(error, "Cart loading failed.")}`
              : getErrorMessage(error, "Your saved cart could not be loaded."),
          );
        }
      } finally {
        if (active) {
          setItemsOwnerId(nextUserId);
          setIsLoaded(true);
        }
      }
    }

    void loadForUser();
    return () => {
      active = false;
    };
  }, [isAuthLoaded, user?.id, replaceItems]);

  const refreshCart = useCallback(async () => {
    if (!user) return true;
    try {
      await loadDatabaseCart();
      setCartError(null);
      return true;
    } catch (error) {
      setCartError(getErrorMessage(error, "Your cart could not be refreshed."));
      return false;
    }
  }, [loadDatabaseCart, user]);

  const addItem = useCallback(
    async (
      product: ListingProduct,
      quantity = 1,
      options: CartItemOptions = {},
    ) => {
      if (!user) {
        if (!product.inStock) return "This product is currently unavailable.";

        const selectedVariant = options.variant ?? "Standard Edition";
        const id = JSON.stringify([
          product.id,
          options.color ?? "",
          selectedVariant,
        ]);
        const lineItem: CartLineItem = {
          id,
          productId: product.id,
          productSnapshot: {
            name: product.name,
            brand: product.brand,
            image: product.image,
            imageAlt: product.imageAlt,
            category: product.category,
          },
          quantity: normalizeQuantity(quantity),
          selectedColor: options.color,
          selectedVariant,
          unitPrice: options.price ?? product.price,
          originalUnitPrice: options.originalPrice ?? product.originalPrice,
          savedForLater: false,
        };
        const existingItem = itemsRef.current.find((item) => item.id === id);
        replaceItems(
          existingItem
            ? itemsRef.current.map((item) =>
                item.id === id
                  ? {
                      ...lineItem,
                      quantity: Math.min(
                        MAX_CART_QUANTITY,
                        existingItem.quantity + lineItem.quantity,
                      ),
                    }
                  : item,
              )
            : [...itemsRef.current, lineItem],
        );
        setCartError(null);
        return null;
      }

      try {
        const cart = await fetchAccountData<ApiCart>("/api/cart", {
          method: "POST",
          body: JSON.stringify({
            productSlug: product.id,
            quantity: normalizeQuantity(quantity),
            selectedColor: options.color,
            selectedVariant: options.variant ?? "Standard Edition",
          }),
        });
        replaceItems(toCartItems(cart));
        setCartError(null);
        return null;
      } catch (error) {
        const message = getErrorMessage(error, "The product could not be added to your cart.");
        setCartError(message);
        return message;
      }
    },
    [replaceItems, user],
  );

  const setQuantity = useCallback(
    async (itemId: string, quantity: number) => {
      const nextQuantity = normalizeQuantity(quantity);
      if (!user) {
        replaceItems(
          itemsRef.current.map((item) =>
            item.id === itemId ? { ...item, quantity: nextQuantity } : item,
          ),
        );
        return;
      }

      try {
        const cart = await fetchAccountData<ApiCart>(
          `/api/cart/items/${encodeURIComponent(itemId)}`,
          {
            method: "PATCH",
            body: JSON.stringify({ quantity: nextQuantity }),
          },
        );
        replaceItems(toCartItems(cart));
        setCartError(null);
      } catch (error) {
        setCartError(getErrorMessage(error, "The cart quantity could not be updated."));
      }
    },
    [replaceItems, user],
  );

  const setSavedForLater = useCallback(
    async (itemId: string, saved: boolean) => {
      if (!user) {
        replaceItems(
          itemsRef.current.map((item) =>
            item.id === itemId ? { ...item, savedForLater: saved } : item,
          ),
        );
        return;
      }

      try {
        const cart = await fetchAccountData<ApiCart>(
          `/api/cart/items/${encodeURIComponent(itemId)}`,
          {
            method: "PATCH",
            body: JSON.stringify({ savedForLater: saved }),
          },
        );
        replaceItems(toCartItems(cart));
        setCartError(null);
      } catch (error) {
        setCartError(getErrorMessage(error, "The cart item could not be updated."));
      }
    },
    [replaceItems, user],
  );

  const removeItem = useCallback(
    async (itemId: string) => {
      if (!user) {
        replaceItems(itemsRef.current.filter((item) => item.id !== itemId));
        return;
      }

      try {
        const cart = await fetchAccountData<ApiCart>(
          `/api/cart/items/${encodeURIComponent(itemId)}`,
          { method: "DELETE" },
        );
        replaceItems(toCartItems(cart));
        setCartError(null);
      } catch (error) {
        setCartError(getErrorMessage(error, "The cart item could not be removed."));
      }
    },
    [replaceItems, user],
  );

  const clearCart = useCallback(() => {
    replaceItems([]);
    setCartError(null);
  }, [replaceItems]);

  const visibleItems = useMemo(
    () => (itemsOwnerId === currentUserId ? items : []),
    [currentUserId, items, itemsOwnerId],
  );
  const isCartReady =
    isAuthLoaded && isLoaded && itemsOwnerId === currentUserId;
  const itemCount = useMemo(
    () =>
      visibleItems.reduce(
        (count, item) =>
          item.savedForLater ? count : count + item.quantity,
        0,
      ),
    [visibleItems],
  );

  const contextValue = useMemo(
    () => ({
      items: visibleItems,
      itemCount,
      isLoaded: isCartReady,
      cartError,
      addItem,
      setQuantity,
      setSavedForLater,
      removeItem,
      refreshCart,
      clearCart,
    }),
    [
      visibleItems,
      itemCount,
      isCartReady,
      cartError,
      addItem,
      setQuantity,
      setSavedForLater,
      removeItem,
      refreshCart,
      clearCart,
    ],
  );

  return (
    <CartContext.Provider value={contextValue}>{children}</CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider.");
  }
  return context;
}
