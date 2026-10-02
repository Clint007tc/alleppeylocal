'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

export interface CartVariant {
  id: string;
  variantName: string;
  size?: string;
  color?: string;
  priceOverride?: number;
}

export interface CartItem {
  productId: string;
  productName: string;
  shopId: string;
  shopName: string;
  shopSlug: string;
  price: number;
  mockupUrl?: string;
  quantity: number;
  variant?: CartVariant;
}

interface CartContextValue {
  items: CartItem[];
  addItem: (item: Omit<CartItem, 'quantity'> & { quantity?: number }) => void;
  removeItem: (productId: string, variantId?: string) => void;
  updateQuantity: (productId: string, variantId: string | undefined, delta: number) => void;
  clearCart: () => void;
  totalItems: number;
  totalAmount: number;
}

const CartContext = createContext<CartContextValue | null>(null);

const CART_KEY = 'hrt_pod_cart';

function getItemKey(productId: string, variantId?: string) {
  return variantId ? `${productId}__${variantId}` : productId;
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(CART_KEY);
      if (stored) setItems(JSON.parse(stored));
    } catch {
      // ignore
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(items));
    } catch {
      // ignore
    }
  }, [items, hydrated]);

  const addItem = useCallback((newItem: Omit<CartItem, 'quantity'> & { quantity?: number }) => {
    const qty = newItem.quantity ?? 1;
    setItems((prev) => {
      const key = getItemKey(newItem.productId, newItem.variant?.id);
      const existing = prev.find(
        (i) => getItemKey(i.productId, i.variant?.id) === key
      );
      if (existing) {
        return prev.map((i) =>
          getItemKey(i.productId, i.variant?.id) === key
            ? { ...i, quantity: i.quantity + qty }
            : i
        );
      }
      return [...prev, { ...newItem, quantity: qty }];
    });
  }, []);

  const removeItem = useCallback((productId: string, variantId?: string) => {
    const key = getItemKey(productId, variantId);
    setItems((prev) => prev.filter((i) => getItemKey(i.productId, i.variant?.id) !== key));
  }, []);

  const updateQuantity = useCallback((productId: string, variantId: string | undefined, delta: number) => {
    const key = getItemKey(productId, variantId);
    setItems((prev) =>
      prev
        .map((i) => {
          if (getItemKey(i.productId, i.variant?.id) !== key) return i;
          const newQty = i.quantity + delta;
          return newQty <= 0 ? null : { ...i, quantity: newQty };
        })
        .filter(Boolean) as CartItem[]
    );
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const totalItems = items.reduce((s, i) => s + i.quantity, 0);
  const totalAmount = items.reduce((s, i) => {
    const price = i.variant?.priceOverride ?? i.price;
    return s + price * i.quantity;
  }, 0);

  return (
    <CartContext.Provider value={{ items, addItem, removeItem, updateQuantity, clearCart, totalItems, totalAmount }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
