"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { cart, MAX_QUANTITY, useCart, type CartItem } from "@/lib/cart";
import { rupees } from "@/lib/site";
import { Icon } from "./icons";

export function CartButton() {
  const { count } = useCart();
  return (
    <button type="button" onClick={cart.open} aria-label={`Open cart, ${count} ${count === 1 ? "item" : "items"}`} className="group flex items-center gap-3 text-left">
      <span className="round-icon">
        <Icon name="cart" />
        {count > 0 && <span key={count} className="cart-pop absolute -top-1 -right-1 grid h-5 min-w-5 place-items-center rounded-full bg-navy-900 px-1 text-xs font-semibold text-white">{count}</span>}
      </span>
      <span className="hidden text-sm leading-snug lg:block">
        <span className="block text-steel">My cart</span>
        <span className="block font-semibold tabular-nums">{count === 0 ? "Empty" : `${count} ${count === 1 ? "item" : "items"}`}</span>
      </span>
    </button>
  );
}

export function QuantityInput({ value, onChange, label }: { value: number; onChange: (n: number) => void; label: string }) {
  return (
    <div className="inline-flex items-center rounded-lg border border-[#8a99ae]" role="group" aria-label={`Quantity of ${label}`}>
      <button type="button" aria-label="One less" disabled={value <= 1} onClick={() => onChange(value - 1)} className="grid size-10 place-items-center disabled:opacity-40"><Icon name="minus" className="size-4" /></button>
      <span className="min-w-8 text-center font-semibold tabular-nums" aria-live="polite">{value}</span>
      <button type="button" aria-label="One more" disabled={value >= MAX_QUANTITY} onClick={() => onChange(value + 1)} className="grid size-10 place-items-center disabled:opacity-40"><Icon name="plus" className="size-4" /></button>
    </div>
  );
}

export function CartLine({ item, unavailable = false }: { item: CartItem; unavailable?: boolean }) {
  return (
    <li className="flex gap-4 border-b border-line py-4">
      {item.image && <Image src={item.image} alt="" width={80} height={80} className="size-20 rounded-lg" />}
      <div className="min-w-0 flex-1">
        <Link href={`/product/${item.slug}`} className="leading-snug font-medium hover:underline">{item.name}</Link>
        {unavailable ? (
          <p className="mt-1 text-danger">No longer available. Remove it to continue.</p>
        ) : (
          <p className="mt-0.5 text-steel">{rupees(item.price)} each</p>
        )}
        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2">
          {!unavailable && <QuantityInput label={item.name} value={item.quantity} onChange={(n) => cart.setQuantity(item.id, n)} />}
          <button type="button" onClick={() => cart.remove(item.id)} className="py-2 text-link underline">Remove</button>
          {!unavailable && <span className="ml-auto font-semibold tabular-nums">{rupees(item.price * item.quantity)}</span>}
        </div>
      </div>
    </li>
  );
}

export function CartDrawer() {
  const { items, open, subtotal } = useCart();
  const dialog = useRef<HTMLDialogElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    if (open) dialog.current?.showModal();
    else dialog.current?.close();
  }, [open]);
  useEffect(() => cart.close(), [pathname]);

  return (
    <dialog ref={dialog} aria-labelledby="cart-title" onClose={cart.close} onClick={(e) => e.target === e.currentTarget && cart.close()} className="drawer m-0 ml-auto h-dvh max-h-none w-[min(27rem,100vw)] max-w-none bg-white backdrop:bg-navy-950/60">
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between border-b border-line py-3 pr-3 pl-5">
          <h2 id="cart-title" className="text-xl">Your cart</h2>
          <button type="button" aria-label="Close cart" onClick={cart.close} className="grid size-11 place-items-center"><Icon name="close" /></button>
        </div>
        {items.length === 0 ? (
          <div className="p-5">
            <p>Your cart is empty.</p>
            <Link href="/shop" onClick={cart.close} className="btn-navy mt-4">Shop products</Link>
          </div>
        ) : (
          <>
            <ul className="flex-1 overflow-y-auto px-5">{items.map((i) => <CartLine key={i.id} item={i} />)}</ul>
            <div className="border-t border-line p-5">
              <p className="flex justify-between text-lg font-semibold"><span>Subtotal</span><span className="tabular-nums">{rupees(subtotal)}</span></p>
              <p className="mt-1 text-copy text-steel">We confirm delivery and installation charges by phone.</p>
              <div className="mt-4 grid grid-cols-2 gap-3">
                <Link href="/cart" className="btn-line">View cart</Link>
                <Link href="/checkout" className="btn-gold">Checkout</Link>
              </div>
            </div>
          </>
        )}
      </div>
    </dialog>
  );
}
