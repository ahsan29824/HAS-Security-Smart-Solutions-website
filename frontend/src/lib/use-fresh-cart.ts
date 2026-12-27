"use client";

import { useCallback, useEffect, useState } from "react";
import { cart, useCart } from "./cart";
import { send } from "./client";
import type { Product } from "./types";

/** The cart, with prices and stock checked against the shop when the page opens. */
export function useFreshCart() {
  const state = useCart();
  const [unavailable, setUnavailable] = useState<number[]>([]);
  const ids = state.items.map((i) => i.id).join(",");

  const refresh = useCallback(async () => {
    if (!ids) return;
    const wanted = ids.split(",").map(Number);
    const result = await send<Product[]>("POST", "/cart", { ids: wanted });
    if (!result.ok) return; // The server checks everything again when the order is placed.
    cart.sync(result.data);
    setUnavailable(wanted.filter((id) => !result.data.find((p) => p.id === id)?.purchasable));
  }, [ids]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- state is set after the network answers
    void refresh();
  }, [refresh]);

  const missing = unavailable.filter((id) => state.items.some((i) => i.id === id));
  const subtotal = state.items.filter((i) => !missing.includes(i.id)).reduce((n, i) => n + i.price * i.quantity, 0);
  return { ...state, subtotal, unavailable: missing, refresh };
}
