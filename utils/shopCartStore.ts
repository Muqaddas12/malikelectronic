import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useSyncExternalStore } from 'react';

export type CartEntry = {
  productId: string;
  quantity: number;
};

type ShopStoreState = {
  items: CartEntry[];
  recentlyViewed: string[];
};

const empty: ShopStoreState = { items: [], recentlyViewed: [] };
let state: ShopStoreState = empty;
let ready: Promise<void> | undefined;
let writes = Promise.resolve();
const listeners = new Set<() => void>();
const STORAGE_KEY = 'shop.cart.v1';
const MAX_RECENTLY_VIEWED = 12;

const emit = () => listeners.forEach((listener) => listener());

const isValidEntry = (v: unknown): v is CartEntry =>
  !!v &&
  typeof v === 'object' &&
  typeof (v as CartEntry).productId === 'string' &&
  (v as CartEntry).productId.length > 0 &&
  Number.isSafeInteger((v as CartEntry).quantity) &&
  (v as CartEntry).quantity > 0 &&
  (v as CartEntry).quantity <= 999;

export function loadShopCart() {
  return (ready ??= AsyncStorage.getItem(STORAGE_KEY)
    .then((raw) => {
      if (!raw) return;
      const data = JSON.parse(raw);
      if (data && typeof data === 'object') {
        state = {
          items: Array.isArray(data.items) ? data.items.filter(isValidEntry) : [],
          recentlyViewed: Array.isArray(data.recentlyViewed)
            ? data.recentlyViewed
                .filter((id: unknown): id is string => typeof id === 'string' && id.length > 0)
                .slice(0, MAX_RECENTLY_VIEWED)
            : [],
        };
        emit();
      }
    })
    .catch(() => {
      /* Keep cart usable even if local storage read fails. */
    }));
}

async function update(change: (previous: ShopStoreState) => ShopStoreState) {
  await loadShopCart();
  const next = change(state);
  state = next;
  emit();
  const save = writes
    .catch(() => {})
    .then(() => AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)));
  writes = save;
  await save;
}

export const addToCart = (productId: string, delta = 1) =>
  update((s) => {
    const existing = s.items.find((item) => item.productId === productId);
    if (!existing) {
      if (delta <= 0) return s;
      return {
        ...s,
        items: [...s.items, { productId, quantity: Math.min(999, delta) }],
      };
    }
    const nextQty = existing.quantity + delta;
    if (nextQty <= 0) {
      return {
        ...s,
        items: s.items.filter((item) => item.productId !== productId),
      };
    }
    return {
      ...s,
      items: s.items.map((item) =>
        item.productId === productId
          ? { ...item, quantity: Math.min(999, nextQty) }
          : item,
      ),
    };
  });

export const setCartQuantity = (productId: string, quantity: number) =>
  update((s) => {
    if (!Number.isSafeInteger(quantity) || quantity <= 0) {
      return {
        ...s,
        items: s.items.filter((item) => item.productId !== productId),
      };
    }
    const capped = Math.min(999, quantity);
    const exists = s.items.some((item) => item.productId === productId);
    return {
      ...s,
      items: exists
        ? s.items.map((item) =>
            item.productId === productId ? { ...item, quantity: capped } : item,
          )
        : [...s.items, { productId, quantity: capped }],
    };
  });

export const removeFromCart = (productId: string) =>
  update((s) => ({
    ...s,
    items: s.items.filter((item) => item.productId !== productId),
  }));

export const clearCart = () =>
  update((s) => ({
    ...s,
    items: [],
  }));

export const recordRecentlyViewed = (productId: string) =>
  update((s) => {
    if (!productId) return s;
    const nextRecent = [
      productId,
      ...s.recentlyViewed.filter((id) => id !== productId),
    ].slice(0, MAX_RECENTLY_VIEWED);
    return {
      ...s,
      recentlyViewed: nextRecent,
    };
  });

export function useShopCart() {
  useEffect(() => {
    void loadShopCart();
  }, []);

  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    () => state,
    () => empty,
  );
}
