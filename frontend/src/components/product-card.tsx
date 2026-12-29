import Image from "./photo";
import Link from "next/link";
import { productWhatsapp } from "@/lib/site";
import type { Product } from "@/lib/types";
import { AddToCart } from "./add-to-cart";
import { Icon, WhatsAppIcon } from "./icons";
import { Reveal } from "./reveal";
import { WishlistButton } from "./wishlist-ui";

export function Price({ price, className = "" }: { price: number; className?: string }) {
  return <p className={`font-extrabold tabular-nums ${className}`}><span className="text-[0.6em]">Rs. </span>{price.toLocaleString("en-PK")}</p>;
}

/** Stands in for a photo until the owner uploads one. It never shows another model as if it were this one. */
export const NoPhoto = ({ icon, small = false }: { icon: string; small?: boolean }) => (
  <span className="grid size-full place-content-center justify-items-center gap-2 text-center text-steel">
    <Icon name={icon} className={small ? "size-6" : "size-14 opacity-60 sm:size-18"} />
    {!small && <span className="text-sm">Photo on request</span>}
  </span>
);

export function ProductCard({ product: p, priority = false, list = false }: { product: Product; priority?: boolean; list?: boolean }) {
  const href = `/product/${p.slug}`;
  return (
    <article className={`group relative flex rounded-2xl border border-line bg-white p-2 shadow-sm shadow-coal-950/5 transition duration-300 ease-soft hover:border-[#c9cdcd] hover:shadow-xl hover:shadow-coal-950/10 ${list ? "gap-1 sm:gap-3" : "flex-col lg:hover:-translate-y-1"}`}>
      <div className={`relative shrink-0 self-start overflow-hidden rounded-xl bg-linear-to-b from-[#f7f8f8] to-[#eceeee] ${list ? "w-28 sm:w-48" : "w-full"}`}>
        <Link href={href} tabIndex={-1} aria-hidden="true" className={`relative block ${list ? "aspect-square" : "aspect-[10/9]"}`}>
          {p.images[0] ? <Image src={p.images[0]} alt={p.name} fill priority={priority} quality={88} sizes="(min-width: 1024px) 300px, 46vw" className={`object-contain p-2.5 mix-blend-multiply transition-transform duration-500 ease-soft group-hover:scale-106 sm:p-4 ${list ? "" : "max-sm:pt-8"}`} /> : <NoPhoto icon={p.category.icon} />}
        </Link>
        {p.stock_status === "out_of_stock" && <span className="absolute bottom-2 left-2 rounded-full bg-coal-900 px-2.5 py-1 text-xs leading-none font-medium text-white">Out of stock</span>}
        {!list && <WishlistButton product={p} className="absolute top-1 right-1 grid size-10 place-items-center rounded-full text-coal-900 transition-colors duration-200 hover:bg-coal-900 hover:text-white sm:top-2 sm:right-2 sm:bg-white sm:shadow-sm sm:shadow-coal-950/15" />}
      </div>
      <div className="flex min-w-0 flex-1 flex-col px-1.5 pt-3 pb-1.5 sm:px-2.5 sm:pb-2.5">
        <p className="truncate text-xs font-semibold tracking-widest text-steel uppercase">{p.brand?.name ?? p.category.name.split(" & ")[0]}</p>
        <h3 className="mt-1 text-copy leading-snug font-semibold sm:text-base"><Link href={href} className="hover:underline">{p.name}</Link></h3>
        {p.short_description && <p className={`mt-1.5 text-copy leading-normal text-steel ${list ? "line-clamp-2 max-w-[70ch]" : "line-clamp-3 max-sm:hidden"}`}>{p.short_description}</p>}
        <div className={`@container mt-auto pt-3 sm:pt-4 ${list ? "sm:max-w-76" : ""}`}>
          {p.price !== null && <Price price={p.price} className="mb-2.5 text-xl sm:text-2xl" />}
          {/* The card's own width decides what fits: first the icon goes, then WhatsApp, which is also inside "Inquire now". */}
          <div className={`flex gap-1.5 sm:gap-2 max-sm:min-h-11 [&>button:first-child]:flex-1 ${list ? "@max-[16.5rem]:[&>button:first-child]:px-1 @max-[16.5rem]:[&>button:first-child>svg]:hidden" : "@max-[13rem]:[&>button:first-child]:px-1 @max-[13rem]:[&>button:first-child>svg]:hidden"}`}>
            <AddToCart product={p} />
            <a href={productWhatsapp(p)} target="_blank" rel="noopener" aria-label={`Ask about ${p.name} on WhatsApp`} title="Ask on WhatsApp" className={`grid w-11 shrink-0 place-items-center rounded-xl bg-[#e3f4e9] text-[#0f8545] transition-colors duration-200 hover:bg-[#0f8545] hover:text-white sm:rounded-lg ${list ? "@max-[12.75rem]:hidden" : "@max-[8.75rem]:hidden"}`}><WhatsAppIcon /></a>
            {list && <WishlistButton product={p} className="grid w-11 shrink-0 place-items-center rounded-xl border border-line transition-colors duration-200 hover:border-coal-900 @max-[9.4rem]:hidden sm:rounded-lg" />}
          </div>
        </div>
      </div>
    </article>
  );
}

export const ProductGrid = ({ products, priority = 0, list = false, row = false }: { products: Product[]; priority?: number; list?: boolean; row?: boolean }) => (
  <Reveal className={list ? "grid gap-3" : `grid grid-cols-2 gap-2.5 sm:gap-5 ${row && products.length === 4 ? "md:grid-cols-4" : "md:grid-cols-3 lg:grid-cols-[repeat(auto-fill,minmax(15.5rem,1fr))]"}`}>
    {products.map((p, i) => <ProductCard key={p.id} product={p} priority={i < priority} list={list} />)}
  </Reveal>
);
