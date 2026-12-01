"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  ReactNode,
} from "react";
import { Product } from "@/lib/products";

export interface CartItem {
  /** Product SKU. */
  sku: string;
  /** ERP product UUID (needed by the checkout API). */
  productId?: string;
  /** Variant id when the product has variants; undefined otherwise. */
  variantId?: string;
  variantName?: string;
  name: string;
  brand: string;
  price: number;
  image: string;
  qty: number;
  /** Stock cap at the moment it was added/last synced (used to clamp qty). */
  stock: number;
}

function cartKey(sku: string, variantId?: string) {
  return variantId ? `${sku}::${variantId}` : sku;
}

interface CartContextValue {
  items: CartItem[];
  addItem: (product: Product, qty?: number, variantId?: string) => void;
  addItems: (productsToAdd: Product[]) => void;
  removeItem: (sku: string, variantId?: string) => void;
  setQty: (sku: string, qty: number, variantId?: string) => void;
  clear: () => void;
  count: number;
  total: number;
}

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "soom_cart";

function stockFor(product: Product, variantId?: string): number {
  if (variantId && product.variants) {
    const v = product.variants.find((v) => v.id === variantId);
    if (v) return v.stock;
  }
  return product.stock ?? Infinity;
}

function toCartItem(product: Product, qty: number, variantId?: string): CartItem {
  const stock = stockFor(product, variantId);
  const variant = variantId
    ? product.variants?.find((v) => v.id === variantId)
    : undefined;
  return {
    sku: product.sku,
    productId: product.erpId,
    variantId,
    variantName: variant?.name,
    name: product.name,
    brand: product.brand,
    price: product.price ?? 0,
    image: product.images[0] ?? "",
    qty: Math.max(1, Math.min(qty, stock > 0 ? stock : qty)),
    stock,
  };
}

// Items persisted under the old numeric-id scheme are no longer valid
// (SKUs are strings). Drop anything that doesn't look like our current
// shape instead of crashing the cart.
function isValidPersistedItem(item: unknown): item is CartItem {
  return (
    !!item &&
    typeof item === "object" &&
    typeof (item as CartItem).sku === "string" &&
    typeof (item as CartItem).price === "number" &&
    typeof (item as CartItem).qty === "number"
  );
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  // Load persisted cart on mount. Reading localStorage during the initial
  // render would desync client/server output (SSR has no localStorage), so
  // this has to happen in an effect rather than a useState initializer.
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          // eslint-disable-next-line react-hooks/set-state-in-effect
          setItems(parsed.filter(isValidPersistedItem));
        }
      }
    } catch {
      // ignore corrupted storage
    }
    setHydrated(true);
  }, []);

  // Persist on every change (after initial hydration)
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore quota / privacy-mode errors
    }
  }, [items, hydrated]);

  const addItem = useCallback((product: Product, qty = 1, variantId?: string) => {
    setItems((prev) => {
      const key = cartKey(product.sku, variantId);
      const existing = prev.find((i) => cartKey(i.sku, i.variantId) === key);
      const stock = stockFor(product, variantId);
      if (existing) {
        const nextQty = Math.min(existing.qty + qty, stock > 0 ? stock : existing.qty + qty);
        return prev.map((i) =>
          cartKey(i.sku, i.variantId) === key ? { ...i, qty: nextQty, stock } : i
        );
      }
      return [...prev, toCartItem(product, qty, variantId)];
    });
  }, []);

  const addItems = useCallback((productsToAdd: Product[]) => {
    setItems((prev) => {
      const next = [...prev];
      for (const product of productsToAdd) {
        const key = cartKey(product.sku);
        const idx = next.findIndex((i) => cartKey(i.sku, i.variantId) === key);
        const stock = stockFor(product);
        if (idx >= 0) {
          const nextQty = Math.min(next[idx].qty + 1, stock > 0 ? stock : next[idx].qty + 1);
          next[idx] = { ...next[idx], qty: nextQty, stock };
        } else {
          next.push(toCartItem(product, 1));
        }
      }
      return next;
    });
  }, []);

  const removeItem = useCallback((sku: string, variantId?: string) => {
    const key = cartKey(sku, variantId);
    setItems((prev) => prev.filter((i) => cartKey(i.sku, i.variantId) !== key));
  }, []);

  const setQty = useCallback((sku: string, qty: number, variantId?: string) => {
    const key = cartKey(sku, variantId);
    setItems((prev) =>
      qty <= 0
        ? prev.filter((i) => cartKey(i.sku, i.variantId) !== key)
        : prev.map((i) =>
            cartKey(i.sku, i.variantId) === key
              ? { ...i, qty: i.stock > 0 ? Math.min(qty, i.stock) : qty }
              : i
          )
    );
  }, []);

  const clear = useCallback(() => setItems([]), []);

  const count = useMemo(() => items.reduce((sum, i) => sum + i.qty, 0), [items]);
  const total = useMemo(
    () => items.reduce((sum, i) => sum + i.qty * i.price, 0),
    [items]
  );

  const value: CartContextValue = {
    items,
    addItem,
    addItems,
    removeItem,
    setQty,
    clear,
    count,
    total,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart debe usarse dentro de <CartProvider>");
  return ctx;
}
