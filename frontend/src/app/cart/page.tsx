import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { CartPageView } from "@/components/cart-page";
import { PageIntro } from "@/components/page-parts";
import { pricesShown } from "@/lib/api";

export const metadata: Metadata = { title: "Your Cart", robots: { index: false } };

export default async function CartPage() {
  if (!(await pricesShown())) redirect("/shop");
  return (<><PageIntro title="Your cart" trail={[{ name: "Cart", href: "/cart" }]} /><CartPageView /></>);
}
