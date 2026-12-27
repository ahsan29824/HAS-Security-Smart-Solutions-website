import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LogoutButton, ProfileForm } from "@/components/auth-forms";
import { StatusBadge } from "@/components/order-status";
import { customerFetch } from "@/lib/session";
import { formatDate, rupees } from "@/lib/site";
import type { Customer, Order } from "@/lib/types";

export const metadata: Metadata = { title: "My Account", robots: { index: false } };

export default async function AccountPage() {
  const customer = await customerFetch<Customer>("/auth/me");
  if (!customer) redirect("/login");
  const orders = (await customerFetch<Order[]>("/auth/orders")) ?? [];
  return (
    <>
      <div className="bg-mist">
        <div className="shell flex flex-wrap items-center gap-4 py-8 sm:gap-5 sm:py-12">
          <span aria-hidden="true" className="grid size-14 shrink-0 place-items-center rounded-full bg-gold-bright text-2xl font-semibold sm:size-18">{customer.name.charAt(0).toUpperCase()}</span>
          <div className="min-w-0 flex-1"><h1 className="text-2xl sm:text-4xl">{customer.name}</h1><p className="truncate text-steel">{customer.email}</p></div>
          <LogoutButton />
        </div>
      </div>
      <div className="shell grid items-start gap-10 pt-9 sm:pt-12 lg:grid-cols-[1.5fr_1fr] lg:gap-12">
        <section>
          <h2 className="text-2xl">Your orders</h2>
          {orders.length === 0 ? (
            <div className="mt-4 rounded-2xl bg-mist p-6"><p>You have not ordered yet. Orders you place while logged in appear here.</p><Link href="/shop" className="btn-navy mt-4">Shop products</Link></div>
          ) : (
            <ul className="mt-4 space-y-4">
              {orders.map((o) => (
                <li key={o.token} className="rounded-2xl border border-line p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p><span className="text-lg font-semibold">{o.number}</span><span className="block text-sm text-steel">{formatDate(o.created_at)}</span></p>
                    <StatusBadge status={o.status} />
                  </div>
                  <ul className="mt-4 space-y-1.5 border-t border-line pt-4">
                    {o.items.map((i, n) => <li key={n} className="flex justify-between gap-4"><span>{i.name} <span className="text-steel">x {i.quantity}</span></span><span className="shrink-0 tabular-nums">{rupees(i.line_total)}</span></li>)}
                  </ul>
                  <div className="mt-4 flex items-center justify-between gap-4">
                    <p className="text-steel">Total <span className="ml-1 text-lg font-semibold text-ink tabular-nums">{rupees(o.total)}</span></p>
                    <Link href={`/order/${o.token}`} aria-label={`View order ${o.number}`} className="btn-line">View order</Link>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className="rounded-2xl bg-mist p-5 sm:p-7"><h2 className="mb-4 text-2xl">Your details</h2><ProfileForm customer={customer} /></section>
      </div>
    </>
  );
}
