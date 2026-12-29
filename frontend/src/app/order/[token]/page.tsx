import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { WhatsAppIcon } from "@/components/icons";
import { StatusBadge, StatusSteps } from "@/components/order-status";
import { API_URL } from "@/lib/api";
import { formatDate, rupees, whatsappLink } from "@/lib/site";
import type { Order } from "@/lib/types";

export const metadata: Metadata = { title: "Your Order", robots: { index: false, follow: false }, referrer: "no-referrer" };

export default async function OrderPage({ params, searchParams }: { params: Promise<{ token: string }>; searchParams: Promise<{ placed?: string }> }) {
  const { token } = await params;
  if (!/^[A-Za-z0-9]{40}$/.test(token)) notFound();
  const res = await fetch(`${API_URL}/orders/${token}`, { headers: { Accept: "application/json" }, cache: "no-store" });
  if (res.status === 404) notFound();
  if (!res.ok) throw new Error(`Order request failed with status ${res.status}`);
  const order: Order = (await res.json()).data;
  const quote = order.payment_method === "quote";

  return (
    <div className="shell max-w-4xl py-10">
      {(await searchParams).placed && (
        <p role="status" className="mb-6 rounded-lg bg-coal-900 px-5 py-4 text-lg font-medium text-white">
          {quote ? "Quote request sent." : "Order placed."} We will call {order.phone} to confirm.
        </p>
      )}
      <div className="flex flex-wrap items-center gap-4"><h1 className="text-3xl sm:text-4xl">Order {order.number}</h1><StatusBadge status={order.status} /></div>
      <p className="mt-1 text-steel">Placed on {formatDate(order.created_at)}. Save this page to check the status later.</p>
      <StatusSteps status={order.status} />

      {order.payment_method === "bank_transfer" && (
        <section className="mt-8 rounded-xl border border-coal-900 bg-white p-6">
          <h2 className="text-xl">Bank transfer</h2>
          <p className="mt-2 whitespace-pre-line">{order.bank_details || "We will send the account details by phone or WhatsApp when we confirm your order."}</p>
          <p className="mt-2">Write {order.number} as the payment reference.</p>
        </section>
      )}

      <div className="mt-8 grid gap-8 md:grid-cols-[1.5fr_1fr]">
        <section>
          <h2 className="text-xl">Items</h2>
          <ul className="mt-2">
            {order.items.map((i, n) => (
              <li key={n} className="flex justify-between gap-4 border-b border-line py-3"><span>{i.name} x {i.quantity}</span><span className="shrink-0 tabular-nums">{rupees(i.line_total)}</span></li>
            ))}
          </ul>
          <p className="flex justify-between py-3 text-lg font-semibold"><span>{quote ? "Equipment total" : "Total"}</span><span className="tabular-nums">{rupees(order.total)}</span></p>
        </section>
        <section>
          <h2 className="text-xl">{quote ? "Site" : "Delivery"}</h2>
          <address className="mt-3 not-italic">{order.customer_name}<br />{order.phone}<br />{order.address}<br />{order.city}</address>
          <p className="mt-3 text-steel">{order.payment_label}</p>
        </section>
      </div>
      <div className="mt-8 flex flex-wrap gap-3">
        <a href={whatsappLink(`Assalam o Alaikum, I am asking about my order ${order.number}.`)} target="_blank" rel="noopener" className="btn-dark"><WhatsAppIcon />Ask about this order</a>
        <Link href="/shop" className="btn-line">Continue shopping</Link>
      </div>
    </div>
  );
}
