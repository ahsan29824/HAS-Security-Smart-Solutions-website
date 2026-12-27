import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { CheckoutForm } from "@/components/checkout-form";
import { PageIntro } from "@/components/page-parts";
import { pricesShown } from "@/lib/api";
import { customerFetch } from "@/lib/session";
import type { Customer } from "@/lib/types";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };

export default async function CheckoutPage() {
  // Read the login first. It keeps this page out of the static build, so it also works when prices are switched on later.
  const customer = await customerFetch<Customer>("/auth/me");
  if (!(await pricesShown())) redirect("/shop");
  return (<><PageIntro title="Checkout" trail={[{ name: "Cart", href: "/cart" }, { name: "Checkout", href: "/checkout" }]} /><CheckoutForm customer={customer} /></>);
}
