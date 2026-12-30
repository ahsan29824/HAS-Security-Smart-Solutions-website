"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent, type ReactNode } from "react";
import { inMenuOrder } from "@/lib/brands";
import { rupees } from "@/lib/site";
import type { Filters } from "@/lib/types";
import { Icon } from "./icons";

const withQuery = (basePath: string, query: URLSearchParams) => `${basePath}${query.size ? `?${query}` : ""}`;

type Props = { filters: Filters; query: string; basePath: string; categories: ReactNode; title: ReactNode; tools: ReactNode; children: ReactNode };

/** The shop page: filters on the left, then the title box and the products. On phones the filters open with the button. */
export function ShopLayout({ filters, query, basePath, categories, title, tools, children }: Props) {
  const router = useRouter();
  const [flipped, setFlipped] = useState(false); // filters start hidden on phones and visible on computers
  const [pending, startTransition] = useTransition();
  const current = new URLSearchParams(query);
  const chosenBrands = current.get("brand")?.split(",") ?? [];
  const inStock = current.get("in_stock") === "1";

  const open = (next: URLSearchParams) => startTransition(() => router.push(withQuery(basePath, next), { scroll: false }));

  function apply(form: HTMLFormElement) {
    const data = new FormData(form);
    const next = new URLSearchParams();
    for (const key of ["search", "sort", "view"]) {
      const value = current.get(key);
      if (value) next.set(key, value);
    }
    const brands = data.getAll("brand").join(",");
    if (brands) next.set("brand", brands);
    for (const key of ["min_price", "max_price", "in_stock"]) {
      const value = String(data.get(key) ?? "").trim();
      if (value) next.set(key, value);
    }
    open(next);
  }

  function toggleStock() {
    const next = new URLSearchParams(query);
    next.delete("page");
    if (inStock) next.delete("in_stock");
    else next.set("in_stock", "1");
    open(next);
  }

  const check = "flex cursor-pointer items-center gap-2.5 py-1.5 text-copy";
  return (
    <div className={`shell-wide grid items-start gap-4 pt-4 lg:gap-5 lg:pt-5 ${flipped ? "" : "lg:grid-cols-[18.25rem_minmax(0,1fr)]"}`}>
      <aside id="shop-filters" className={`panel order-2 px-4 pt-1 pb-5 lg:order-none lg:sticky lg:top-42 lg:max-h-[calc(100dvh-12rem)] lg:overflow-y-auto ${flipped ? "lg:hidden" : "max-lg:hidden"}`}>
        <Section title="Categories" open><nav aria-label="Categories">{categories}</nav></Section>
        <form
          key={query} aria-busy={pending} className={`transition-opacity ${pending ? "opacity-60" : ""}`}
          onSubmit={(e: FormEvent<HTMLFormElement>) => { e.preventDefault(); apply(e.currentTarget); }}
          onChange={(e) => (e.target as unknown as HTMLInputElement).type === "checkbox" && apply(e.currentTarget)}
        >
          {filters.brands.length > 0 && (
            <Section title="Brand" open={chosenBrands.length > 0}>
              {inMenuOrder(filters.brands).map((b) => (
                <label key={b.slug} className={check}>
                  <input type="checkbox" name="brand" value={b.slug} defaultChecked={chosenBrands.includes(b.slug)} className="size-4.5 accent-coal-900" />
                  {b.name}<span className="text-sm text-steel">({b.products_count})</span>
                </label>
              ))}
            </Section>
          )}
          {filters.max_price > 0 && (
            <Section title="Price" open={current.has("min_price") || current.has("max_price")}>
              <div className="flex items-center gap-2">
                <input type="number" name="min_price" min={0} inputMode="numeric" placeholder="From" aria-label="Lowest price in rupees" defaultValue={current.get("min_price") ?? ""} className="field min-w-0 flex-1" />
                <span className="text-steel">to</span>
                <input type="number" name="max_price" min={0} inputMode="numeric" placeholder="To" aria-label="Highest price in rupees" defaultValue={current.get("max_price") ?? ""} className="field min-w-0 flex-1" />
              </div>
              <p className="mt-2 text-sm text-steel">Up to {rupees(filters.max_price)} here</p>
              <button type="submit" className="btn-line mt-3 w-full">Show results</button>
            </Section>
          )}
          <Section title="Availability" open={inStock}>
            <label className={check}><input type="checkbox" name="in_stock" value="1" defaultChecked={inStock} className="size-4.5 accent-coal-900" />In stock only</label>
          </Section>
        </form>
        <Link href={basePath} className="btn-dark mt-5 w-full py-2.5 text-sm uppercase">Reset</Link>
      </aside>

      <div className="contents lg:block lg:space-y-5">
        <div className="panel order-1 px-4 py-4 sm:px-5">
          <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
            <div className="min-w-0 flex-1 basis-72">{title}</div>
            {tools}
          </div>
          <div className="mt-3.5 flex flex-wrap gap-2">
            <button type="button" aria-controls="shop-filters" onClick={() => setFlipped(!flipped)} className="btn-dark px-4"><Icon name="filter" className="size-4" />Filters</button>
            <button type="button" aria-pressed={inStock} onClick={toggleStock} className="btn-line rounded-full px-4 aria-pressed:border-coal-900 aria-pressed:bg-mist"><span className="size-2.5 rounded-full bg-[#1c9c50]" />In Stock</button>
          </div>
        </div>
        <div className={`order-3 min-w-0 transition-opacity ${pending ? "opacity-60" : ""}`}>{children}</div>
      </div>
    </div>
  );
}

function Section({ title, open = false, children }: { title: string; open?: boolean; children: ReactNode }) {
  return (
    <details open={open} className="group/section border-b border-line">
      <summary className="flex list-none items-center justify-between py-3.5 [&::-webkit-details-marker]:hidden">{title}<Icon name="chevron" className="size-4 transition-transform duration-200 group-open/section:rotate-180" /></summary>
      <div className="pb-4">{children}</div>
    </details>
  );
}

export function SortSelect({ query, basePath }: { query: string; basePath: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const current = new URLSearchParams(query);
  return (
    <label className="flex items-center gap-2">
      <span className="max-sm:sr-only">Sort By :</span>
      <select
        value={current.get("sort") ?? "newest"} aria-busy={pending}
        onChange={(e) => {
          const next = new URLSearchParams(query);
          next.delete("page");
          if (e.target.value === "newest") next.delete("sort");
          else next.set("sort", e.target.value);
          startTransition(() => router.push(withQuery(basePath, next), { scroll: false }));
        }}
        className="rounded-lg bg-white py-2 pr-1 pl-2 text-copy max-sm:text-[1rem]"
      >
        <option value="newest">Newest</option>
        <option value="price_asc">Price: low to high</option>
        <option value="price_desc">Price: high to low</option>
      </select>
    </label>
  );
}
