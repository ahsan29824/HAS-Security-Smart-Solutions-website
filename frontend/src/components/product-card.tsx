import Image from "next/image";
import Link from "next/link";
import { productWhatsapp } from "@/lib/site";
import type { Product } from "@/lib/types";
import { AddToCart } from "./add-to-cart";
import { WhatsAppIcon } from "./icons";
import { Reveal } from "./reveal";
import { WishlistButton } from "./wishlist-ui";

export function Price({ price, className = "" }: { price: number; className?: string }) {
  return <p className={`font-extrabold tabular-nums ${className}`}><span className="text-[0.6em]">Rs. </span>{price.toLocaleString("en-PK")}</p>;
}

const tool = "grid size-10 place-items-center text-coal-900 transition-colors duration-200 hover:bg-mist";

export function ProductCard({ product: p, priority = false, list = false }: { product: Product; priority?: boolean; list?: boolean }) {
  const href = `/product/${p.slug}`;
  return (
    <article className={`group panel relative overflow-hidden transition-shadow duration-300 hover:shadow-lg hover:shadow-coal-950/10 ${list ? "flex" : "flex flex-col"}`}>
      <div className={`relative shrink-0 overflow-hidden ${list ? "w-32 border-r border-line sm:w-52" : "border-b border-line"}`}>
        <Link href={href} tabIndex={-1} aria-hidden="true" className="relative block aspect-square">
          {p.images[0] && <Image src={p.images[0]} alt={p.name} fill priority={priority} quality={88} sizes="(min-width: 1024px) 300px, 46vw" className="object-contain p-4 mix-blend-multiply transition-transform duration-500 ease-soft group-hover:scale-104 sm:p-5" />}
        </Link>
        {p.stock_status === "out_of_stock" && <span className="absolute top-4 left-0 bg-coal-900 py-1 pr-5 pl-2 text-xs font-semibold text-white [clip-path:polygon(0_0,100%_0,calc(100%-0.6rem)_50%,100%_100%,0_100%)]">Out of stock</span>}
        {/* Always there on touch screens. With a mouse it slides in, as does the button below the photo. */}
        <div className={`absolute top-2 right-2 overflow-hidden rounded-lg border border-line bg-white transition duration-300 ease-soft lg:translate-x-14 lg:group-focus-within:translate-x-0 lg:group-hover:translate-x-0 ${list ? "max-sm:hidden" : ""}`}>
          <WishlistButton product={p} className={tool} />
          <a href={productWhatsapp(p)} target="_blank" rel="noopener" aria-label={`Ask about ${p.name} on WhatsApp`} title="Ask on WhatsApp" className={`${tool} max-lg:hidden`}><WhatsAppIcon /></a>
        </div>
        {!list && <div className="absolute inset-x-0 bottom-0 grid translate-y-full transition-transform duration-300 ease-soft group-focus-within:translate-y-0 group-hover:translate-y-0 max-lg:hidden [&>button]:rounded-none! [&>button]:bg-graphite [&>button]:hover:bg-coal-900"><AddToCart product={p} /></div>}
      </div>
      <div className="flex min-w-0 flex-1 flex-col p-3 sm:p-4">
        <p className="truncate text-xs font-semibold tracking-widest text-steel uppercase">{p.brand?.name ?? p.category.name.split(" & ")[0]}</p>
        <h3 className="mt-1 font-sans text-copy leading-snug font-semibold"><Link href={href} className="hover:underline">{p.name}</Link></h3>
        {list && p.short_description && <p className="mt-1.5 max-w-[70ch] text-copy text-steel max-sm:line-clamp-2">{p.short_description}</p>}
        {p.price !== null && <Price price={p.price} className="mt-1.5 text-xl sm:text-2xl" />}
        <div className={`mt-auto pt-3 ${list ? "sm:w-48" : "lg:hidden"} grid`}><AddToCart product={p} /></div>
      </div>
    </article>
  );
}

export const ProductGrid = ({ products, priority = 0, list = false, row = false }: { products: Product[]; priority?: number; list?: boolean; row?: boolean }) => (
  <Reveal className={list ? "grid gap-3" : `grid grid-cols-2 gap-3 sm:gap-5 ${row && products.length === 4 ? "md:grid-cols-4" : "md:grid-cols-3 lg:grid-cols-[repeat(auto-fill,minmax(15.5rem,1fr))]"}`}>
    {products.map((p, i) => <ProductCard key={p.id} product={p} priority={i < priority} list={list} />)}
  </Reveal>
);
