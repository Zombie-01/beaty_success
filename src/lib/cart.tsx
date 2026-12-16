import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

import { PRODUCTS } from "@/content/products";
import {
  addLine,
  itemCount,
  removeLine,
  resolveLines,
  setLineQty,
  subtotal,
  type CartLine,
  type ResolvedLine,
} from "./cart-logic";

const STORAGE_KEY = "bs-cart-v1";

type CartContextValue = {
  lines: ResolvedLine[];
  count: number;
  subtotal: number;
  isOpen: boolean;
  open: () => void;
  close: () => void;
  add: (slug: string, variantId: string, qty?: number) => void;
  setQty: (slug: string, variantId: string, qty: number) => void;
  remove: (slug: string, variantId: string) => void;
  clear: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [raw, setRaw] = useState<CartLine[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [isOpen, setOpen] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) setRaw(JSON.parse(stored) as CartLine[]);
    } catch {
      /* ignore corrupt storage */
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(raw));
    } catch {
      /* storage full or unavailable */
    }
  }, [raw, hydrated]);

  const add = useCallback((slug: string, variantId: string, qty = 1) => {
    setRaw((l) => addLine(l, slug, variantId, qty));
    setOpen(true);
  }, []);
  const setQty = useCallback(
    (slug: string, variantId: string, qty: number) => setRaw((l) => setLineQty(l, slug, variantId, qty)),
    [],
  );
  const remove = useCallback(
    (slug: string, variantId: string) => setRaw((l) => removeLine(l, slug, variantId)),
    [],
  );

  const value = useMemo<CartContextValue>(
    () => ({
      lines: resolveLines(raw, PRODUCTS),
      count: itemCount(raw),
      subtotal: subtotal(raw, PRODUCTS),
      isOpen,
      open: () => setOpen(true),
      close: () => setOpen(false),
      add,
      setQty,
      remove,
      clear: () => setRaw([]),
    }),
    [raw, isOpen, add, setQty, remove],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
