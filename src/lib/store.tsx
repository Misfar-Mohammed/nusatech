"use client";

import { createContext, useContext, useEffect, useState, useCallback } from "react";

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
  lastRemoved: CartItem | null;
  addToCart: (item: Omit<CartItem, "quantity">, qty?: number) => { ok: boolean; reason?: string };
  updateQuantity: (productId: string, color: string, storage: string, quantity: number) => void;
  removeFromCart: (productId: string, color: string, storage: string) => void;
  undoRemove: () => void;
  clearLastRemoved: () => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const CART_KEY = "nusatech_cart_v1";
const WISHLIST_KEY = "nusatech_wishlist_v1";

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [lastRemoved, setLastRemoved] = useState<CartItem | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const rawCart = localStorage.getItem(CART_KEY);
      if (rawCart) setCart(JSON.parse(rawCart));
      const rawWish = localStorage.getItem(WISHLIST_KEY);
      if (rawWish) setWishlist(JSON.parse(rawWish));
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

  const addToCart = useCallback(
    (item: Omit<CartItem, "quantity">, qty = 1): { ok: boolean; reason?: string } => {
      if (item.maxStock <= 0) {
        return { ok: false, reason: "This item is out of stock." };
      }
      let result: { ok: boolean; reason?: string } = { ok: true };
      setCart((prev) => {
        const idx = prev.findIndex(
          (c) =>
            c.productId === item.productId &&
            c.selectedColor === item.selectedColor &&
            c.selectedStorage === item.selectedStorage
        );
        if (idx >= 0) {
          const existing = prev[idx];
          const nextQty = existing.quantity + qty;
          if (nextQty > item.maxStock) {
            result = { ok: false, reason: `Only ${item.maxStock} left in stock.` };
            return prev;
          }
          const copy = [...prev];
          copy[idx] = { ...existing, quantity: nextQty, maxStock: item.maxStock };
          return copy;
        }
        const safeQty = Math.min(qty, item.maxStock);
        return [...prev, { ...item, quantity: safeQty }];
      });
      return result;
    },
    []
  );

  const updateQuantity = useCallback(
    (productId: string, color: string, storage: string, quantity: number) => {
      setCart((prev) =>
        prev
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
          .filter((item) => item.quantity > 0)
      );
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
      return prev.filter(
        (item) =>
          !(
            item.productId === productId &&
            item.selectedColor === color &&
            item.selectedStorage === storage
          )
      );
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
      return [...prev, lastRemoved];
    });
    setLastRemoved(null);
  }, [lastRemoved]);

  const clearLastRemoved = useCallback(() => setLastRemoved(null), []);
  const clearCart = useCallback(() => setCart([]), []);

  const toggleWishlist = useCallback((productId: string) => {
    setWishlist((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  }, []);

  const isWishlisted = useCallback(
    (productId: string) => wishlist.includes(productId),
    [wishlist]
  );

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotalIdr = cart.reduce((sum, item) => sum + item.price_idr * item.quantity, 0);

  return (
    <StoreContext.Provider
      value={{
        cart,
        cartCount,
        subtotalIdr,
        wishlist,
        lastRemoved,
        addToCart,
        updateQuantity,
        removeFromCart,
        undoRemove,
        clearLastRemoved,
        clearCart,
        toggleWishlist,
        isWishlisted,
      }}
    >
      {children}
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
