"use client";

import { useSyncExternalStore } from "react";
import type { Product } from "./types";

const KEY = "has-wishlist";
const EMPTY: Product[] = [];

let items = EMPTY;
let loaded = false;
const listeners = new Set<() => void>();

function readStorage(): Product[] {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(saved) ? saved.filter((p) => Number.isInteger(p?.id) && p.slug && p.category && Array.isArray(p.images)) : EMPTY;
  } catch {
    return EMPTY;
  }
}

function set(next: Product[]) {
  items = next;
  listeners.forEach((notify) => notify());
}

function save(next: Product[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Private mode can block storage. The list still works until the page is closed.
  }
  set(next);
}

function subscribe(notify: () => void) {
  listeners.add(notify);
  const onStorage = (e: StorageEvent) => e.key === KEY && set(readStorage());
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(notify);
    window.removeEventListener("storage", onStorage);
  };
}

function snapshot() {
  if (!loaded) {
    loaded = true;
    items = readStorage();
  }
  return items;
}

export const wishlist = {
  toggle(product: Product) {
    const now = snapshot();
    save(now.some((p) => p.id === product.id) ? now.filter((p) => p.id !== product.id) : [...now, product]);
  },
  /** Copies current names, prices and stock from the shop. A product the shop no longer sells is left as it was saved. */
  sync: (products: Product[]) => save(snapshot().map((old) => products.find((p) => p.id === old.id) ?? old)),
};

export const useWishlist = () => useSyncExternalStore(subscribe, snapshot, () => EMPTY);
