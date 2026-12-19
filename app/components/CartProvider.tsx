"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { formatPrice, parsePrice } from "../lib/price";
import type { Product } from "../lib/products";

export type CartItem = {
  id: string;
  name: string;
  unitPrice: number;
  cups: number;
};

type CartContextValue = {
  items: CartItem[];
  cups: number;
  total: number;
  totalLabel: string;
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
  add: (product: Product) => void;
  setCups: (id: string, cups: number) => void;
  remove: (id: string) => void;
  removePurchased: (
    purchased: { id?: string; product: string; quantity: number }[],
  ) => void;
  clear: () => void;
};

const STORAGE_KEY = "moon-cafe-cart";
const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      if (raw) {
        setItems(JSON.parse(raw) as CartItem[]);
      }
    } catch {
      sessionStorage.removeItem(STORAGE_KEY);
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    }
  }, [items, ready]);

  const value = useMemo(() => {
    const cups = items.reduce((sum, item) => sum + item.cups, 0);
    const total = items.reduce(
      (sum, item) => sum + item.unitPrice * item.cups,
      0,
    );

    return {
      items,
      cups,
      total,
      totalLabel: formatPrice(total),
      isOpen,
      openCart() {
        setIsOpen(true);
      },
      closeCart() {
        setIsOpen(false);
      },
      toggleCart() {
        setIsOpen((open) => !open);
      },
      add(product: Product) {
        const unitPrice = parsePrice(product.price);
        setItems((current) => {
          const existing = current.find((item) => item.id === product.id);
          if (existing) {
            return current.map((item) =>
              item.id === product.id
                ? { ...item, cups: item.cups + 1 }
                : item,
            );
          }

          return [
            ...current,
            { id: product.id, name: product.name, unitPrice, cups: 1 },
          ];
        });
        setIsOpen(true);
      },
      setCups(id: string, cups: number) {
        const nextCups = Math.floor(Number(cups));
        setItems((current) => {
          if (!Number.isFinite(nextCups) || nextCups <= 0) {
            return current.filter((item) => item.id !== id);
          }

          return current.map((item) =>
            item.id === id ? { ...item, cups: nextCups } : item,
          );
        });
      },
      remove(id: string) {
        setItems((current) => current.filter((item) => item.id !== id));
      },
      removePurchased(
        purchased: { id?: string; product: string; quantity: number }[],
      ) {
        setItems((current) => {
          let next = current;

          for (const item of purchased) {
            next = next.flatMap((cartItem) => {
              const matchesId = Boolean(item.id) && cartItem.id === item.id;
              const matchesName = cartItem.name === item.product;
              if (!matchesId && !matchesName) {
                return [cartItem];
              }

              const remaining = cartItem.cups - item.quantity;
              return remaining > 0 ? [{ ...cartItem, cups: remaining }] : [];
            });
          }

          return next;
        });
      },
      clear() {
        setItems([]);
      },
    };
  }, [items, isOpen]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const cart = useContext(CartContext);
  if (!cart) {
    throw new Error("useCart must be used within CartProvider");
  }
  return cart;
}
