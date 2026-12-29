"use client";

import Link from "next/link";
import { rupees } from "@/lib/site";
import { useFreshCart } from "@/lib/use-fresh-cart";
import { CartLine } from "./cart-ui";
import { EmptyState } from "./empty-state";

export function CartPageView() {
  const { items, subtotal, unavailable } = useFreshCart();
  if (items.length === 0) {
    return (
      <EmptyState photo="bullet" title="Your cart is empty" text="Add cameras, locks, alarms or anything else you need, and it will wait for you here.">
        <Link href="/shop" className="btn-dark">Shop products</Link>
        <Link href="/contact" className="btn-line">Ask us what you need</Link>
      </EmptyState>
    );
  }
  return (
    <div className="shell grid gap-10 py-8 lg:grid-cols-[1fr_22rem]">
      <ul>{items.map((i) => <CartLine key={i.id} item={i} unavailable={unavailable.includes(i.id)} />)}</ul>
      <aside className="self-start rounded-xl bg-mist p-6">
        <h2 className="text-xl">Order summary</h2>
        <p className="mt-4 flex justify-between text-lg font-semibold"><span>Subtotal</span><span className="tabular-nums">{rupees(subtotal)}</span></p>
        <p className="mt-2 text-steel">We confirm delivery and installation charges by phone.</p>
        {unavailable.length > 0
          ? <p className="mt-5 text-danger">Remove the unavailable products to continue.</p>
          : <Link href="/checkout" className="btn-dark mt-5 w-full">Checkout</Link>}
        <Link href="/shop" className="btn-line mt-3 w-full">Continue shopping</Link>
      </aside>
    </div>
  );
}
