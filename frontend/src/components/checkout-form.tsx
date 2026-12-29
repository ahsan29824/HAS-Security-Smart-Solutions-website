"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { cart } from "@/lib/cart";
import { send } from "@/lib/client";
import { rupees } from "@/lib/site";
import type { Customer, Order } from "@/lib/types";
import { useFreshCart } from "@/lib/use-fresh-cart";
import { FormError, formValues, TextArea, TextField } from "./form";

const methods = [
  { value: "cod", label: "Cash on delivery", text: "Pay in cash when your order arrives." },
  { value: "bank_transfer", label: "Bank transfer", text: "We share account details after you place the order." },
  { value: "quote", label: "Installation quote request", text: "We call you, visit the site and quote for equipment and fitting. Nothing to pay now." },
];

function newKey() {
  // crypto.randomUUID needs https, so this also works on a plain http test address.
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

export function CheckoutForm({ customer }: { customer: Customer | null }) {
  const router = useRouter();
  const { items, subtotal, unavailable, refresh } = useFreshCart();
  const [method, setMethod] = useState("cod");
  const [placed, setPlaced] = useState(false);
  const [state, setState] = useState<{ busy?: boolean; message?: string; errors?: Record<string, string> }>({});
  const key = useRef<string>(null);
  const errors = state.errors ?? {};

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setState({ busy: true });
    key.current ??= newKey();
    const result = await send<Order>("POST", "/orders", {
      ...formValues(form),
      checkout_key: key.current,
      expected_total: subtotal,
      items: items.map((i) => ({ product_id: i.id, quantity: i.quantity })),
    });
    if (result.ok) {
      setPlaced(true);
      cart.clear();
      router.push(`/order/${result.data.token}?placed=1`);
      return;
    }
    if (result.errors.expected_total || result.errors.items) await refresh();
    setState({ message: result.message, errors: result.errors });
  }

  if (placed) return <p role="status" className="shell py-12 text-lg">Opening your order</p>;
  if (items.length === 0) {
    return <div className="shell py-12"><p className="text-lg">Your cart is empty, so there is nothing to check out.</p><Link href="/shop" className="btn-dark mt-5">Shop products</Link></div>;
  }

  return (
    <form onSubmit={submit} className="shell grid gap-10 py-8 lg:grid-cols-[1fr_24rem] lg:gap-14">
      <div className="space-y-9">
        <fieldset className="grid gap-5 sm:grid-cols-2">
          <legend className="mb-4 font-display text-2xl font-semibold">Your details</legend>
          {!customer && <p className="sm:col-span-2">Have an account? <Link href="/login?next=/checkout" className="text-link underline">Log in</Link> to fill this in and track your order. You can also order without one.</p>}
          <TextField label="Full name" name="customer_name" autoComplete="name" maxLength={120} defaultValue={customer?.name} error={errors.customer_name} />
          <TextField label="Phone" name="phone" type="tel" autoComplete="tel" placeholder="0300 1234567" defaultValue={customer?.phone} error={errors.phone} hint="We call this number to confirm." />
          <TextField label="Email" name="email" type="email" autoComplete="email" optional defaultValue={customer?.email} error={errors.email} />
          <TextField label="City" name="city" autoComplete="address-level2" maxLength={80} defaultValue={customer?.city ?? "Karachi"} error={errors.city} />
          <div className="sm:col-span-2"><TextField label="Address" name="address" autoComplete="street-address" maxLength={500} placeholder="House or shop number, street, area" defaultValue={customer?.address ?? ""} error={errors.address} /></div>
          <div className="sm:col-span-2"><TextArea label="Note" name="customer_note" optional maxLength={2000} rows={3} error={errors.customer_note} /></div>
        </fieldset>
        <fieldset>
          <legend className="mb-4 font-display text-2xl font-semibold">How would you like to pay?</legend>
          <div className="space-y-3">
            {methods.map((m) => (
              <label key={m.value} className="flex cursor-pointer gap-3.5 rounded-lg border border-line p-4 has-checked:border-coal-900 has-checked:bg-mist">
                <input type="radio" name="payment_method" value={m.value} checked={method === m.value} onChange={() => setMethod(m.value)} className="mt-1 size-5 accent-coal-900" />
                <span><span className="block font-semibold">{m.label}</span><span className="text-steel">{m.text}</span></span>
              </label>
            ))}
          </div>
        </fieldset>
      </div>
      <aside className="self-start rounded-xl bg-mist p-6">
        <h2 className="text-xl">Your order</h2>
        <ul className="mt-4 space-y-3">
          {items.map((i) => (
            <li key={i.id} className="flex justify-between gap-4 leading-snug">
              <span className={unavailable.includes(i.id) ? "text-danger" : ""}>{i.name} x {i.quantity}{unavailable.includes(i.id) && " (not available)"}</span>
              <span className="shrink-0 tabular-nums">{rupees(i.price * i.quantity)}</span>
            </li>
          ))}
        </ul>
        <p className="mt-4 flex justify-between border-t border-line pt-4 text-xl font-semibold"><span>{method === "quote" ? "Equipment total" : "Total"}</span><span className="tabular-nums">{rupees(subtotal)}</span></p>
        <p className="mt-1 text-steel">Delivery and installation charges are confirmed by phone.</p>
        <div className="mt-5 space-y-3">
          <FormError>{state.message}</FormError>
          {unavailable.length > 0
            ? <Link href="/cart" className="btn-dark w-full">Fix cart to continue</Link>
            : <button disabled={state.busy} className="btn-dark w-full">{state.busy ? "Sending" : method === "quote" ? "Request quote" : "Place order"}</button>}
        </div>
      </aside>
    </form>
  );
}
