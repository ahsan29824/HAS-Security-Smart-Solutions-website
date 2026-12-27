import Image from "next/image";
import Link from "next/link";
import { getCategories, getFilters, getProducts } from "@/lib/api";
import { categoryPhoto } from "@/lib/category-photo";
import { site } from "@/lib/site";
import type { Category } from "@/lib/types";
import { Icon } from "./icons";
import { JsonLd } from "./page-parts";
import { ProductGrid } from "./product-card";
import { ShopFilters, SortSelect } from "./shop-filters";

export type ShopSearch = Record<string, string | string[] | undefined>;
const KEYS = ["search", "brand", "min_price", "max_price", "sort", "page"] as const;

/** Keeps only known, valid filters, so a mistyped address shows products and not an error. */
export function cleanQuery(raw: ShopSearch) {
  const query = new URLSearchParams();
  for (const key of KEYS) {
    const value = (Array.isArray(raw[key]) ? raw[key].join(",") : raw[key])?.trim().slice(0, key === "brand" ? 400 : 100);
    if (!value) continue;
    if (["min_price", "max_price", "page"].includes(key) && !/^[1-9]\d{0,8}$/.test(value)) continue;
    if (key === "sort" && !["newest", "price_asc", "price_desc"].includes(value)) continue;
    query.set(key, value);
  }
  return query;
}

export async function ShopView({ category, query, basePath }: { category?: Category; query: URLSearchParams; basePath: string }) {
  const apiQuery = new URLSearchParams(query);
  if (category) apiQuery.set("category", category.slug);
  const [categories, filters, products] = await Promise.all([getCategories(), getFilters(category?.slug), getProducts(apiQuery)]);
  const { current_page: page, last_page: pages, total } = products.meta;

  const pageHref = (n: number) => {
    const next = new URLSearchParams(query);
    if (n > 1) next.set("page", String(n));
    else next.delete("page");
    return `${basePath}${next.size ? `?${next}` : ""}`;
  };

  const row = "group flex items-center gap-3 rounded-xl px-2 py-1.5 text-copy leading-snug transition-colors duration-200 hover:bg-white aria-[current]:bg-navy-900 aria-[current]:font-medium aria-[current]:text-white";
  const thumb = "block size-11 shrink-0 overflow-hidden rounded-lg bg-white p-1.5";
  const categoryList = (
    <ul className="space-y-1">
      <li>
        <Link href="/shop" aria-current={category ? undefined : "page"} className={row}>
          <span className={`${thumb} text-navy-900`}><Icon name="grid" className="size-full p-1" /></span>All products
        </Link>
      </li>
      {categories.map((c) => (
        <li key={c.id}>
          <Link href={`/category/${c.slug}`} aria-current={c.id === category?.id ? "page" : undefined} className={row}>
            <span className={thumb}><Image src={categoryPhoto(c.icon)} alt="" width={72} height={72} className="size-full object-contain transition-transform duration-500 ease-soft group-hover:scale-110" /></span>
            <span className="flex-1">{c.name}</span>
            <span className="pr-1 text-sm tabular-nums opacity-65">{c.products_count}</span>
          </Link>
        </li>
      ))}
    </ul>
  );

  return (
    <div className="shell grid gap-8 pt-8 lg:grid-cols-[18.5rem_1fr] lg:pt-10">
      {products.data.length > 0 && <JsonLd data={{ "@type": "ItemList", itemListElement: products.data.map((p, i) => ({ "@type": "ListItem", position: i + 1, name: p.name, url: `${site.url}/product/${p.slug}` })) }} />}
      <aside>
        <ShopFilters key={query.toString()} filters={filters} query={query.toString()} basePath={basePath} categories={categoryList} />
      </aside>
      <div>
        <div className="mb-4 flex min-h-11 items-center justify-between gap-4">
          <p className="text-steel" role="status">
            {total} {total === 1 ? "product" : "products"}{query.get("search") ? ` for “${query.get("search")}”` : ""}
          </p>
          {filters.prices && <SortSelect query={query.toString()} basePath={basePath} />}
        </div>
        {products.data.length > 0 ? (
          <ProductGrid products={products.data} priority={3} />
        ) : (
          <div className="rounded-xl bg-mist p-8">
            <h2 className="text-xl">No products match</h2>
            <p className="mt-1">Remove a filter or search for something shorter. You can also ask us, as we supply more than we list here.</p>
            <div className="mt-4 flex flex-wrap gap-3">
              <Link href={basePath} className="btn-navy">Clear filters</Link>
              <Link href="/contact" className="btn-line">Ask for a product</Link>
            </div>
          </div>
        )}
        {pages > 1 && (
          <nav aria-label="Pages" className="mt-9 flex flex-wrap gap-2">
            {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
              <Link key={n} href={pageHref(n)} aria-label={`Page ${n}`} aria-current={n === page ? "page" : undefined} className="grid size-11 place-items-center rounded-lg border border-line font-semibold hover:border-navy-900 aria-[current]:bg-navy-900 aria-[current]:text-white">{n}</Link>
            ))}
          </nav>
        )}
      </div>
    </div>
  );
}
