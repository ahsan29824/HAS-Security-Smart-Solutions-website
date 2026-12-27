"use client";

import { useSyncExternalStore } from "react";
import type { Product } from "./types";

export type CartItem = { id: number; slug: string; name: string; price: number; image: string | null; quantity: number };
type State = { items: CartItem[]; open: boolean };

const KEY = "has-cart";
const EMPTY: State = { items: [], open: false };
export const MAX_QUANTITY = 99;

let state = EMPTY;
let loaded = false;
const listeners = new Set<() => void>();

function readStorage(): CartItem[] {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(saved) ? saved.filter((i) => Number.isInteger(i?.id) && i.quantity > 0) : [];
  } catch {
    return [];
  }
}

function set(next: State) {
  state = next;
  listeners.forEach((notify) => notify());
}

function save(items: CartItem[], open = state.open) {
  try {
    localStorage.setItem(KEY, JSON.stringify(items));
  } catch {
    // Private mode can block storage. The cart still works until the page is closed.
  }
  set({ items, open });
}

function subscribe(notify: () => void) {
  listeners.add(notify);
  const onStorage = (e: StorageEvent) => e.key === KEY && set({ ...state, items: readStorage() });
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(notify);
    window.removeEventListener("storage", onStorage);
  };
}

function snapshot() {
  if (!loaded) {
    loaded = true;
    state = { ...state, items: readStorage() };
  }
  return state;
}

const clamp = (n: number) => Math.min(MAX_QUANTITY, Math.max(1, Math.round(n) || 1));

export const cart = {
  add(product: Product, quantity = 1) {
    if (product.price === null) return;
    const { items } = snapshot();
    const existing = items.find((i) => i.id === product.id);
    const line = { id: product.id, slug: product.slug, name: product.name, price: product.price, image: product.images[0] ?? null };
    save(
      existing
        ? items.map((i) => (i.id === product.id ? { ...line, quantity: clamp(i.quantity + quantity) } : i))
        : [...items, { ...line, quantity: clamp(quantity) }],
      true,
    );
  },
  setQuantity: (id: number, quantity: number) =>
    save(state.items.map((i) => (i.id === id ? { ...i, quantity: clamp(quantity) } : i))),
  remove: (id: number) => save(state.items.filter((i) => i.id !== id)),
  clear: () => save([], false),
  open: () => set({ ...state, open: true }),
  close: () => set({ ...state, open: false }),
  /** Copies current names and prices from the shop into the cart. */
  sync: (products: Product[]) =>
    save(
      state.items.map((i) => {
        const p = products.find((x) => x.id === i.id);
        return p && p.price !== null ? { ...i, name: p.name, price: p.price, image: p.images[0] ?? null } : i;
      }),
    ),
};

export function useCart() {
  const { items, open } = useSyncExternalStore(subscribe, snapshot, () => EMPTY);
  return {
    items,
    open,
    count: items.reduce((n, i) => n + i.quantity, 0),
    subtotal: items.reduce((n, i) => n + i.price * i.quantity, 0),
  };
}
