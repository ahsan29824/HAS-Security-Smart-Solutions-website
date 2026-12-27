import type { Metadata } from "next";
import Link from "next/link";
import { EmptyState } from "@/components/empty-state";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <EmptyState photo="dome" heading="h1" title="This page does not exist" text="The product may have been removed or the address may be mistyped. Search above, or start from the shop.">
      <Link href="/shop" className="btn-navy">Shop products</Link>
      <Link href="/" className="btn-line">Go to the home page</Link>
    </EmptyState>
  );
}
