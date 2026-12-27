"use client";

import { useState } from "react";
import { cart } from "@/lib/cart";
import type { Product } from "@/lib/types";
import { QuantityInput } from "./cart-ui";
import { Icon } from "./icons";
import { Inquire } from "./inquire";

export function AddToCart({ product, withQuantity = false }: { product: Product; withQuantity?: boolean }) {
  const [quantity, setQuantity] = useState(1);
  if (product.price === null) {
    return <Inquire product={product} className="btn-navy px-3 whitespace-nowrap max-sm:rounded-xl" />;
  }
  if (!product.purchasable) return <button type="button" disabled className="btn-navy px-3 whitespace-nowrap max-sm:rounded-xl">Out of stock</button>;
  const button = (
    <button type="button" onClick={() => cart.add(product, quantity)} className={`${withQuantity ? "btn-gold flex-1 px-3" : "btn-navy px-3 max-sm:rounded-xl"} whitespace-nowrap`}>
      <Icon name="cart" className="size-5" />Add to cart
    </button>
  );
  if (!withQuantity) return button;
  return <div className="flex gap-3"><QuantityInput label={product.name} value={quantity} onChange={setQuantity} />{button}</div>;
}
