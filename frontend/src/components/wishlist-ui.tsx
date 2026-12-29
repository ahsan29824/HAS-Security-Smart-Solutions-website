"use client";

import Link from "next/link";
import { useEffect } from "react";
import { send } from "@/lib/client";
import { whatsappLink } from "@/lib/site";
import type { Product } from "@/lib/types";
import { useWishlist, wishlist } from "@/lib/wishlist";
import { EmptyState } from "./empty-state";
import { Icon, WhatsAppIcon } from "./icons";
import { ProductGrid } from "./product-card";

export function WishlistLink() {
  const count = useWishlist().length;
  return (
    <Link href="/wishlist" aria-label={`My wishlist, ${count} ${count === 1 ? "product" : "products"}`} className="group flex items-center gap-3">
      <span className="round-icon">
        <Icon name="heart" />
        {count > 0 && <span key={count} className="cart-pop count-badge">{count}</span>}
      </span>
      <span className="hidden leading-snug xl:block"><span className="block">My Wishlist</span><span className="block text-sm text-steel">View Wishlist</span></span>
    </Link>
  );
}

export function WishlistButton({ product, className = "", label = false }: { product: Product; className?: string; label?: boolean }) {
  const saved = useWishlist().some((p) => p.id === product.id);
  const text = saved ? "Remove from wishlist" : "Add to wishlist";
  return (
    <button type="button" aria-pressed={saved} aria-label={label ? undefined : `${text}: ${product.name}`} title={label ? undefined : text} onClick={() => wishlist.toggle(product)} className={className}>
      <Icon name="heart" className={`size-5 ${saved ? "fill-danger text-danger" : ""}`} />{label && text}
    </button>
  );
}

export function WishlistView() {
  const items = useWishlist();
  const ids = items.map((p) => p.id).join(",");

  useEffect(() => {
    if (!ids) return;
    let current = true;
    // Prices and stock may have changed since the product was saved.
    void send<Product[]>("POST", "/cart", { ids: ids.split(",").map(Number) }).then((r) => { if (current && r.ok) wishlist.sync(r.data); });
    return () => { current = false; };
  }, [ids]);

  if (items.length === 0) {
    return (
      <EmptyState photo="dome" title="Your wishlist is empty" text="Tap the heart on any product to keep it here for later.">
        <Link href="/shop" className="btn-dark">Shop products</Link>
      </EmptyState>
    );
  }
  const message = `Assalam o Alaikum, I am interested in these products:\n${items.map((p) => `- ${p.name}${p.sku ? ` (${p.sku})` : ""}`).join("\n")}`;
  return (
    <div className="shell-wide pt-5">
      <ProductGrid products={items} />
      <div className="mt-8 flex flex-wrap gap-3">
        <a href={whatsappLink(message)} target="_blank" rel="noopener" className="btn-dark"><WhatsAppIcon />Ask about this list on WhatsApp</a>
        <Link href="/shop" className="btn-line">Continue shopping</Link>
      </div>
    </div>
  );
}
