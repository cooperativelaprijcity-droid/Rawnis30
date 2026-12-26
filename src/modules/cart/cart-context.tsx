"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
} from "react";

export interface CartItem {
  productId: string;
  slug: string;
  title: string;
  imageUrl: string;
  priceMad: number;
  unitLabel: string;
  storeName: string;
  quantity: number;
}

interface CartContextValue {
  items: CartItem[];
  totalCount: number;
  totalMad: number;
  addItem: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  removeItem: (productId: string) => void;
  clearCart: () => void;
}

const STORAGE_KEY = "rawnis30_cart_v1";
const EMPTY_ITEMS: CartItem[] = [];
const listeners = new Set<() => void>();
let cachedRaw: string | null | undefined;
let cachedItems: CartItem[] = EMPTY_ITEMS;

function emitChange() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) {
      cachedRaw = undefined;
      listener();
    }
  };
  if (typeof window !== "undefined") {
    window.addEventListener("storage", onStorage);
  }
  return () => {
    listeners.delete(listener);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", onStorage);
    }
  };
}

function getClientSnapshot(): CartItem[] {
  if (typeof window === "undefined") return EMPTY_ITEMS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedItems;
    cachedRaw = raw;
    if (!raw) {
      cachedItems = EMPTY_ITEMS;
      return cachedItems;
    }
    const parsed = JSON.parse(raw);
    cachedItems = Array.isArray(parsed) ? parsed : EMPTY_ITEMS;
    return cachedItems;
  } catch {
    return cachedItems;
  }
}

function getServerSnapshot(): CartItem[] {
  return EMPTY_ITEMS;
}

function writeCart(nextItems: CartItem[]) {
  cachedItems = nextItems;
  try {
    const serialized = JSON.stringify(nextItems);
    cachedRaw = serialized;
    if (typeof window !== "undefined") {
      window.localStorage.setItem(STORAGE_KEY, serialized);
    }
  } catch {
    // لا نعطل تجربة التسوق إذا امتلأ التخزين المحلي أو في التصفح الخاص
  }
  emitChange();
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const items = useSyncExternalStore(
    subscribe,
    getClientSnapshot,
    getServerSnapshot
  );

  const addItem = useCallback(
    (incoming: Omit<CartItem, "quantity">, quantity = 1) => {
      const prev = getClientSnapshot();
      const existing = prev.find((it) => it.productId === incoming.productId);
      const next = existing
        ? prev.map((it) =>
            it.productId === incoming.productId
              ? { ...it, quantity: Math.min(20, it.quantity + quantity) }
              : it
          )
        : [...prev, { ...incoming, quantity: Math.min(20, Math.max(1, quantity)) }];
      writeCart(next);
    },
    []
  );

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    const prev = getClientSnapshot();
    if (quantity <= 0) {
      writeCart(prev.filter((it) => it.productId !== productId));
      return;
    }
    writeCart(
      prev.map((it) =>
        it.productId === productId ? { ...it, quantity: Math.min(20, quantity) } : it
      )
    );
  }, []);

  const removeItem = useCallback((productId: string) => {
    writeCart(getClientSnapshot().filter((it) => it.productId !== productId));
  }, []);

  const clearCart = useCallback(() => {
    writeCart(EMPTY_ITEMS);
  }, []);

  const value = useMemo<CartContextValue>(() => {
    const totalCount = items.reduce((sum, it) => sum + it.quantity, 0);
    const totalMad = items.reduce((sum, it) => sum + it.priceMad * it.quantity, 0);
    return {
      items,
      totalCount,
      totalMad,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
    };
  }, [items, addItem, updateQuantity, removeItem, clearCart]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within CartProvider");
  }
  return ctx;
}
