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
import {
  toListingProduct,
  type CatalogProduct,
} from "../../lib/catalog-client";
import { useAuth } from "../account/auth-provider";
import type { ListingProduct } from "../products/product-data";

type ApiWishlist = {
  items: { product: CatalogProduct }[];
};

type WishlistContextValue = {
  items: ListingProduct[];
  itemCount: number;
  isLoaded: boolean;
  wishlistError: string | null;
  isSaved: (productSlug: string) => boolean;
  toggleItem: (product: ListingProduct) => Promise<string | null>;
  removeItem: (productSlug: string) => Promise<void>;
  refreshWishlist: () => Promise<boolean>;
};

const WishlistContext = createContext<WishlistContextValue | null>(null);

function getErrorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}

function toWishlistItems(wishlist: ApiWishlist) {
  return wishlist.items.map((item) => toListingProduct(item.product));
}

export function WishlistProvider({ children }: { children: ReactNode }) {
  const { user, isLoaded: isAuthLoaded } = useAuth();
  const [items, setItems] = useState<ListingProduct[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [wishlistError, setWishlistError] = useState<string | null>(null);
  const [itemsOwnerId, setItemsOwnerId] = useState<string | null>(null);
  const itemsRef = useRef(items);
  const lastUserId = useRef<string | null>(null);
  const currentUserId = user?.id ?? null;

  const replaceItems = useCallback((nextItems: ListingProduct[]) => {
    itemsRef.current = nextItems;
    setItems(nextItems);
  }, []);

  const loadDatabaseWishlist = useCallback(async () => {
    const wishlist = await fetchAccountData<ApiWishlist>("/api/wishlist");
    replaceItems(toWishlistItems(wishlist));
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
    if (nextUserId === null) {
      let active = true;
      void Promise.resolve().then(() => {
        if (active) {
          if (previousUserId !== null) replaceItems([]);
          setItemsOwnerId(null);
          setWishlistError(null);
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
      setWishlistError(null);
      const failedTransfers: string[] = [];
      for (const product of guestItems) {
        try {
          await fetchAccountData<ApiWishlist>("/api/wishlist", {
            method: "POST",
            body: JSON.stringify({ productSlug: product.id }),
          });
        } catch (error) {
          failedTransfers.push(
            `${product.name}: ${getErrorMessage(error, "transfer failed.")}`,
          );
        }
      }

      try {
        const wishlist = await fetchAccountData<ApiWishlist>("/api/wishlist");
        if (active) {
          replaceItems(toWishlistItems(wishlist));
          setWishlistError(
            failedTransfers.length > 0
              ? `Some guest wishlist items could not be transferred: ${failedTransfers.join("; ")}`
              : null,
          );
        }
      } catch (error) {
        if (active) {
          replaceItems([]);
          setWishlistError(
            getErrorMessage(error, "Your saved wishlist could not be loaded."),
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

  const refreshWishlist = useCallback(async () => {
    if (!user) return true;
    try {
      await loadDatabaseWishlist();
      setWishlistError(null);
      return true;
    } catch (error) {
      setWishlistError(
        getErrorMessage(error, "Your wishlist could not be refreshed."),
      );
      return false;
    }
  }, [loadDatabaseWishlist, user]);

  const isSaved = useCallback(
    (productSlug: string) =>
      itemsOwnerId === currentUserId &&
      items.some((product) => product.id === productSlug),
    [currentUserId, items, itemsOwnerId],
  );

  const toggleItem = useCallback(
    async (product: ListingProduct) => {
      if (!user) {
        const currentlySaved = itemsRef.current.some(
          (item) => item.id === product.id,
        );
        replaceItems(
          currentlySaved
            ? itemsRef.current.filter((item) => item.id !== product.id)
            : [...itemsRef.current, product],
        );
        setWishlistError(null);
        return null;
      }

      const currentlySaved = itemsRef.current.some(
        (item) => item.id === product.id,
      );
      try {
        const wishlist = currentlySaved
          ? await fetchAccountData<ApiWishlist>(
              `/api/wishlist/items/${encodeURIComponent(product.id)}`,
              { method: "DELETE" },
            )
          : await fetchAccountData<ApiWishlist>("/api/wishlist", {
              method: "POST",
              body: JSON.stringify({ productSlug: product.id }),
            });
        replaceItems(toWishlistItems(wishlist));
        setWishlistError(null);
        return null;
      } catch (error) {
        const message = getErrorMessage(
          error,
          "The wishlist could not be updated.",
        );
        setWishlistError(message);
        return message;
      }
    },
    [replaceItems, user],
  );

  const removeItem = useCallback(
    async (productSlug: string) => {
      if (!user) {
        replaceItems(
          itemsRef.current.filter((item) => item.id !== productSlug),
        );
        return;
      }

      try {
        const wishlist = await fetchAccountData<ApiWishlist>(
          `/api/wishlist/items/${encodeURIComponent(productSlug)}`,
          { method: "DELETE" },
        );
        replaceItems(toWishlistItems(wishlist));
        setWishlistError(null);
      } catch (error) {
        setWishlistError(
          getErrorMessage(error, "The wishlist item could not be removed."),
        );
      }
    },
    [replaceItems, user],
  );

  const visibleItems = useMemo(
    () => (itemsOwnerId === currentUserId ? items : []),
    [currentUserId, items, itemsOwnerId],
  );
  const isWishlistLoaded =
    isAuthLoaded && isLoaded && itemsOwnerId === currentUserId;
  const contextValue = useMemo(
    () => ({
      items: visibleItems,
      itemCount: visibleItems.length,
      isLoaded: isWishlistLoaded,
      wishlistError,
      isSaved,
      toggleItem,
      removeItem,
      refreshWishlist,
    }),
    [
      visibleItems,
      isWishlistLoaded,
      wishlistError,
      isSaved,
      toggleItem,
      removeItem,
      refreshWishlist,
    ],
  );

  return (
    <WishlistContext.Provider value={contextValue}>
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error("useWishlist must be used within a WishlistProvider.");
  }
  return context;
}
