import Link from "next/link";
import { getCategories, getFilters, getProducts } from "@/lib/api";
import { site } from "@/lib/site";
import type { Category } from "@/lib/types";
import { BrandLogo } from "./brand-logo";
import { Icon } from "./icons";
import { Breadcrumbs, JsonLd, type Crumb } from "./page-parts";
import { ProductGrid } from "./product-card";
import { ShopLayout, SortSelect } from "./shop-filters";

export type ShopSearch = Record<string, string | string[] | undefined>;
const KEYS = ["search", "brand", "min_price", "max_price", "sort", "in_stock", "view", "page"] as const;

/** Keeps only known, valid filters, so a mistyped address shows products and not an error. */
export function cleanQuery(raw: ShopSearch) {
  const query = new URLSearchParams();
  for (const key of KEYS) {
    const value = (Array.isArray(raw[key]) ? raw[key].join(",") : raw[key])?.trim().slice(0, key === "brand" ? 400 : 100);
    if (!value) continue;
    if (["min_price", "max_price", "page"].includes(key) && !/^[1-9]\d{0,8}$/.test(value)) continue;
    if (key === "sort" && !["newest", "price_asc", "price_desc"].includes(value)) continue;
    if (key === "in_stock" && value !== "1") continue;
    if (key === "view" && value !== "list") continue;
    query.set(key, value);
  }
  return query;
}

/** First, last and the pages around the current one. 0 stands for a gap. */
function pageList(page: number, pages: number) {
  const near = [...new Set([1, page - 1, page, page + 1, pages])].filter((n) => n >= 1 && n <= pages).sort((a, b) => a - b);
  return near.flatMap((n, i) => (i > 0 && n - near[i - 1] > 1 ? [0, n] : [n]));
}

type Props = { category?: Category; query: URLSearchParams; basePath: string; title: string; text?: string | null; trail: Crumb[]; brand?: string };

export async function ShopView({ category, query, basePath, title, text, trail, brand }: Props) {
  const list = query.get("view") === "list";
  const apiQuery = new URLSearchParams(query);
  apiQuery.delete("view");
  if (category) apiQuery.set("category", category.slug);
  const [categories, filters, products] = await Promise.all([getCategories(), getFilters(category?.slug), getProducts(apiQuery)]);
  const { current_page: page, last_page: pages, total } = products.meta;

  const hrefWith = (key: string, value: string | null) => {
    const next = new URLSearchParams(query);
    if (value) next.set(key, value);
    else next.delete(key);
    return `${basePath}${next.size ? `?${next}` : ""}`;
  };

  const row = "block py-1.5 text-copy leading-snug hover:underline aria-[current]:font-semibold";
  const viewLink = "grid h-9 w-10 place-items-center text-steel hover:text-ink aria-[current]:bg-mist aria-[current]:text-ink";

  return (
    <>
      {products.data.length > 0 && <JsonLd data={{ "@type": "ItemList", itemListElement: products.data.map((p, i) => ({ "@type": "ListItem", position: i + 1, name: p.name, url: `${site.url}/product/${p.slug}` })) }} />}
      <ShopLayout
        filters={filters} query={query.toString()} basePath={basePath}
        categories={
          <ul>
            <li><Link href="/shop" aria-current={category ? undefined : "page"} className={row}>All Products</Link></li>
            {categories.map((c) => (
              <li key={c.id}><Link href={`/category/${c.slug}`} aria-current={c.id === category?.id ? "page" : undefined} className={row}>{c.name} <span className="text-sm font-normal text-steel">({c.products_count})</span></Link></li>
            ))}
          </ul>
        }
        title={
          <>
            <Breadcrumbs trail={trail} />
            {brand && <BrandLogo slug={brand} className="mt-3 mb-2.5 h-7 sm:h-8" />}
            <div className="mt-1.5 flex flex-wrap items-baseline gap-x-3">
              <h1 className="font-sans text-2xl font-extrabold">{title}</h1>
              <p className="text-copy text-steel" role="status">{total} {total === 1 ? "product" : "products"}</p>
            </div>
            {text && <p className="mt-1.5 max-w-[80ch] text-copy text-steel">{text}</p>}
          </>
        }
        tools={
          <div className="flex items-center gap-3">
            {filters.prices && <SortSelect query={query.toString()} basePath={basePath} />}
            <div className="flex overflow-hidden rounded-lg border border-line">
              <Link href={hrefWith("view", null)} scroll={false} aria-label="Show as grid" aria-current={list ? undefined : "true"} className={viewLink}><Icon name="grid" className="size-4" /></Link>
              <Link href={hrefWith("view", "list")} scroll={false} aria-label="Show as list" aria-current={list ? "true" : undefined} className={`${viewLink} border-l border-line`}><Icon name="list" className="size-4" /></Link>
            </div>
          </div>
        }
      >
        {products.data.length > 0 ? (
          <ProductGrid products={products.data} priority={4} list={list} />
        ) : (
          <div className="panel p-8">
            <h2 className="text-xl">No products match</h2>
            <p className="mt-1">Remove a filter or search for something shorter. You can also ask us, as we supply more than we list here.</p>
            <div className="mt-4 flex flex-wrap gap-3">
              <Link href={basePath} className="btn-dark">Clear filters</Link>
              <Link href="/contact" className="btn-line">Ask for a product</Link>
            </div>
          </div>
        )}
        {pages > 1 && (
          <nav aria-label="Pages" className="mt-9 flex flex-wrap justify-center gap-2">
            {pageList(page, pages).map((n, i) => n === 0 ? <span key={`gap-${i}`} className="grid h-11 w-6 place-items-center text-steel">…</span> : (
              <Link key={n} href={hrefWith("page", n > 1 ? String(n) : null)} aria-label={`Page ${n}`} aria-current={n === page ? "page" : undefined} className="grid size-11 place-items-center rounded-lg border border-line bg-white font-semibold hover:border-coal-900 aria-[current]:bg-coal-900 aria-[current]:text-white">{n}</Link>
            ))}
          </nav>
        )}
      </ShopLayout>
    </>
  );
}
