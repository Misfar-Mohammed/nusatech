"use client";

import { createContext, useContext, useEffect, useState, useCallback, useRef } from "react";

export interface CartItem {
  productId: string;
  slug: string;
  name: string;
  price_idr: number;
  image_url: string;
  selectedColor: string;
  selectedStorage: string;
  quantity: number;
  maxStock: number;
}

interface StoreContextValue {
  cart: CartItem[];
  cartCount: number;
  subtotalIdr: number;
  wishlist: string[];
  recentlyViewed: string[];
  lastRemoved: CartItem | null;
  toastMessage: string | null;
  showToast: (msg: string) => void;
  addToCart: (item: Omit<CartItem, "quantity">, qty?: number) => { ok: boolean; reason?: string };
  updateQuantity: (productId: string, color: string, storage: string, quantity: number) => void;
  removeFromCart: (productId: string, color: string, storage: string) => void;
  undoRemove: () => void;
  clearLastRemoved: () => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;
  recordViewed: (productId: string) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const CART_KEY = "nusatech_cart_v1";
const WISHLIST_KEY = "nusatech_wishlist_v1";
const RECENT_KEY = "nusatech_recent_v1";

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const cartRef = useRef<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [recentlyViewed, setRecentlyViewed] = useState<string[]>([]);
  const [lastRemoved, setLastRemoved] = useState<CartItem | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    cartRef.current = cart;
  }, [cart]);

  useEffect(() => {
    try {
      const rawCart = localStorage.getItem(CART_KEY);
      if (rawCart) {
        const parsed = JSON.parse(rawCart) as CartItem[];
        setCart(parsed);
        cartRef.current = parsed;
      }
      const rawWish = localStorage.getItem(WISHLIST_KEY);
      if (rawWish) setWishlist(JSON.parse(rawWish));
      const rawRecent = localStorage.getItem(RECENT_KEY);
      if (rawRecent) setRecentlyViewed(JSON.parse(rawRecent));
    } catch {
      // ignore invalid storage
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  }, [cart, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist));
  }, [wishlist, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(RECENT_KEY, JSON.stringify(recentlyViewed));
  }, [recentlyViewed, hydrated]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 2600);
  }, []);

  const addToCart = useCallback(
    (item: Omit<CartItem, "quantity">, qty = 1): { ok: boolean; reason?: string } => {
      if (item.maxStock <= 0) {
        showToast("This item is out of stock.");
        return { ok: false, reason: "This item is out of stock." };
      }

      const prev = cartRef.current;
      const idx = prev.findIndex(
        (c) =>
          c.productId === item.productId &&
          c.selectedColor === item.selectedColor &&
          c.selectedStorage === item.selectedStorage
      );

      let nextCart: CartItem[];
      if (idx >= 0) {
        const existing = prev[idx];
        const nextQty = existing.quantity + qty;
        if (nextQty > item.maxStock) {
          const msg = `Only ${item.maxStock} left in stock.`;
          showToast(msg);
          return { ok: false, reason: msg };
        }
        nextCart = [...prev];
        nextCart[idx] = { ...existing, quantity: nextQty, maxStock: item.maxStock };
      } else {
        const safeQty = Math.min(Math.max(1, qty), item.maxStock);
        nextCart = [...prev, { ...item, quantity: safeQty }];
      }

      cartRef.current = nextCart;
      setCart(nextCart);
      showToast(`${item.name} added to cart`);
      return { ok: true };
    },
    [showToast]
  );

  const updateQuantity = useCallback(
    (productId: string, color: string, storage: string, quantity: number) => {
      setCart((prev) => {
        const next = prev
          .map((item) => {
            if (
              item.productId === productId &&
              item.selectedColor === color &&
              item.selectedStorage === storage
            ) {
              const clamped = Math.max(0, Math.min(quantity, item.maxStock));
              return { ...item, quantity: clamped };
            }
            return item;
          })
          .filter((item) => item.quantity > 0);
        cartRef.current = next;
        return next;
      });
    },
    []
  );

  const removeFromCart = useCallback((productId: string, color: string, storage: string) => {
    setCart((prev) => {
      const target = prev.find(
        (item) =>
          item.productId === productId &&
          item.selectedColor === color &&
          item.selectedStorage === storage
      );
      if (target) setLastRemoved(target);
      const next = prev.filter(
        (item) =>
          !(
            item.productId === productId &&
            item.selectedColor === color &&
            item.selectedStorage === storage
          )
      );
      cartRef.current = next;
      return next;
    });
  }, []);

  const undoRemove = useCallback(() => {
    if (!lastRemoved) return;
    setCart((prev) => {
      const exists = prev.some(
        (item) =>
          item.productId === lastRemoved.productId &&
          item.selectedColor === lastRemoved.selectedColor &&
          item.selectedStorage === lastRemoved.selectedStorage
      );
      if (exists) return prev;
      const next = [...prev, lastRemoved];
      cartRef.current = next;
      return next;
    });
    setLastRemoved(null);
  }, [lastRemoved]);

  const clearLastRemoved = useCallback(() => setLastRemoved(null), []);
  const clearCart = useCallback(() => {
    cartRef.current = [];
    setCart([]);
  }, []);

  const toggleWishlist = useCallback(
    (productId: string) => {
      setWishlist((prev) => {
        const removing = prev.includes(productId);
        showToast(removing ? "Removed from wishlist" : "Saved to wishlist");
        return removing ? prev.filter((id) => id !== productId) : [...prev, productId];
      });
    },
    [showToast]
  );

  const isWishlisted = useCallback(
    (productId: string) => wishlist.includes(productId),
    [wishlist]
  );

  const recordViewed = useCallback((productId: string) => {
    setRecentlyViewed((prev) => [productId, ...prev.filter((id) => id !== productId)].slice(0, 6));
  }, []);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotalIdr = cart.reduce((sum, item) => sum + item.price_idr * item.quantity, 0);

  return (
    <StoreContext.Provider
      value={{
        cart,
        cartCount,
        subtotalIdr,
        wishlist,
        recentlyViewed,
        lastRemoved,
        toastMessage,
        showToast,
        addToCart,
        updateQuantity,
        removeFromCart,
        undoRemove,
        clearLastRemoved,
        clearCart,
        toggleWishlist,
        isWishlisted,
        recordViewed,
      }}
    >
      {children}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 left-1/2 z-50 -translate-x-1/2 rounded-xl bg-[#14171F] px-4 py-2.5 text-sm font-semibold text-white shadow-lg md:bottom-6"
        >
          {toastMessage}
        </div>
      )}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore must be used inside StoreProvider");
  }
  return ctx;
}
