import Image from "next/image";
import Link from "next/link";
import { productWhatsapp, rupees } from "@/lib/site";
import type { Product } from "@/lib/types";
import { AddToCart } from "./add-to-cart";
import { WhatsAppIcon } from "./icons";
import { Reveal } from "./reveal";

export function Price({ price, className = "" }: { price: number; className?: string }) {
  return <p className={`font-semibold tabular-nums ${className}`}>{rupees(price)}</p>;
}

export function ProductCard({ product: p, priority = false }: { product: Product; priority?: boolean }) {
  return (
    <article className="group relative flex flex-col rounded-2xl bg-[#f4f5f7] p-3 text-center transition duration-300 ease-soft hover:bg-[#eceff4] sm:rounded-3xl sm:p-5">
      <Link href={`/product/${p.slug}`} tabIndex={-1} aria-hidden="true" className="relative block aspect-[4/3] overflow-hidden rounded-xl max-sm:mt-6">
        {p.images[0] && <Image src={p.images[0]} alt={p.name} fill priority={priority} quality={88} sizes="(min-width: 1024px) 300px, 46vw" className="object-contain mix-blend-multiply transition-transform duration-500 ease-soft group-hover:scale-105" />}
        {p.stock_status === "out_of_stock" && <span className="absolute top-0 left-0 rounded bg-navy-950 px-2 py-1 text-xs font-medium text-white">Out of stock</span>}
      </Link>
      <p className="mt-3 truncate text-sm text-steel">{p.brand?.name ?? p.category.name.split(" & ")[0]}</p>
      <h3 className="mt-0.5 mb-2 text-copy leading-snug font-medium sm:text-base"><Link href={`/product/${p.slug}`} className="hover:text-link hover:underline">{p.name}</Link></h3>
      {p.price !== null && <Price price={p.price} className="mt-auto text-base sm:text-lg" />}
      <div className={`grid ${p.price === null ? "mt-auto pt-1.5" : "mt-3 gap-2 sm:grid-cols-[1fr_auto]"}`}>
        <AddToCart product={p} />
        {p.price !== null && <a href={productWhatsapp(p)} target="_blank" rel="noopener" aria-label={`Ask about ${p.name} on WhatsApp`} title="Ask on WhatsApp" className="grid place-items-center rounded-md bg-white text-[#128c4a] hover:bg-[#dff3e6] max-sm:absolute max-sm:top-1.5 max-sm:right-1.5 max-sm:size-9 max-sm:rounded-full max-sm:shadow-sm max-sm:shadow-navy-950/15 sm:w-11"><WhatsAppIcon /></a>}
      </div>
    </article>
  );
}

export const ProductGrid = ({ products, priority = 0 }: { products: Product[]; priority?: number }) => (
  <Reveal className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-[repeat(auto-fill,minmax(15rem,1fr))]">
    {products.map((p, i) => <ProductCard key={p.id} product={p} priority={i < priority} />)}
  </Reveal>
);
