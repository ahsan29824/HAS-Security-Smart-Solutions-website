"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent, type ReactNode } from "react";
import { rupees } from "@/lib/site";
import type { Filters } from "@/lib/types";
import { Icon } from "./icons";

const withQuery = (basePath: string, query: URLSearchParams) => `${basePath}${query.size ? `?${query}` : ""}`;

export function ShopFilters({ filters, query, basePath, categories }: { filters: Filters; query: string; basePath: string; categories: ReactNode }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const current = new URLSearchParams(query);
  const chosenBrands = current.get("brand")?.split(",") ?? [];
  const filtered = ["brand", "min_price", "max_price"].some((key) => current.has(key));

  function apply(form: HTMLFormElement) {
    const data = new FormData(form);
    const next = new URLSearchParams();
    for (const key of ["search", "sort"]) {
      const value = current.get(key);
      if (value) next.set(key, value);
    }
    const brands = data.getAll("brand").join(",");
    if (brands) next.set("brand", brands);
    for (const key of ["min_price", "max_price"]) {
      const value = String(data.get(key) ?? "").trim();
      if (value) next.set(key, value);
    }
    startTransition(() => router.push(withQuery(basePath, next), { scroll: false }));
  }

  return (
    <>
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="btn-line w-full lg:hidden"><Icon name="filter" />Categories and filters</button>
      <div className={`${open ? "menu-in mt-4" : "hidden"} space-y-4 lg:block`}>
        <nav aria-labelledby="filter-category" className="rounded-2xl bg-[#f4f5f7] p-3">
          <h2 id="filter-category" className="px-2 pt-1 pb-2 text-lg">Categories</h2>
          {categories}
        </nav>
        <form
          aria-busy={pending}
          onSubmit={(e: FormEvent<HTMLFormElement>) => { e.preventDefault(); apply(e.currentTarget); }}
          onChange={(e) => (e.target as unknown as HTMLInputElement).type === "checkbox" && apply(e.currentTarget)}
          className={`space-y-6 rounded-2xl bg-[#f4f5f7] p-5 transition-opacity ${pending ? "opacity-60" : ""}`}
        >
          <div className="flex items-baseline justify-between">
            <h2 className="text-lg">Filter</h2>
            {filtered && <Link href={basePath} className="text-sm text-link underline underline-offset-4">Clear all</Link>}
          </div>
          {filters.brands.length > 0 && (
            <fieldset>
              <legend className="mb-2 font-medium">Brand</legend>
              <div className="flex flex-wrap gap-2">
                {filters.brands.map((b) => (
                  <label key={b.slug} className="flex cursor-pointer items-center gap-2 rounded-lg border border-line bg-white px-3.5 py-2 text-copy transition-colors duration-200 hover:border-navy-900 has-checked:border-navy-900 has-checked:bg-navy-900 has-checked:text-white has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-electric">
                    <input type="checkbox" name="brand" value={b.slug} defaultChecked={chosenBrands.includes(b.slug)} className="sr-only" />
                    {b.name}<span className="opacity-70">{b.products_count}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          )}
          {filters.max_price > 0 && (
            <fieldset>
              <legend className="mb-2 font-medium">Price in rupees</legend>
              <div className="flex items-center gap-2">
                <input type="number" name="min_price" min={0} inputMode="numeric" placeholder="From" aria-label="Lowest price" defaultValue={current.get("min_price") ?? ""} className="field min-w-0 flex-1" />
                <span className="text-steel">to</span>
                <input type="number" name="max_price" min={0} inputMode="numeric" placeholder="To" aria-label="Highest price" defaultValue={current.get("max_price") ?? ""} className="field min-w-0 flex-1" />
              </div>
              <p className="mt-2 text-sm text-steel">Up to {rupees(filters.max_price)} here</p>
              <button type="submit" className="btn-navy mt-3 w-full">Show results</button>
            </fieldset>
          )}
        </form>
      </div>
    </>
  );
}

export function SortSelect({ query, basePath }: { query: string; basePath: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const current = new URLSearchParams(query);
  return (
    <label className="flex items-center gap-2.5">
      <span className="text-steel max-sm:sr-only">Sort by</span>
      <select
        value={current.get("sort") ?? "newest"} aria-busy={pending}
        onChange={(e) => {
          const next = new URLSearchParams(query);
          next.delete("page");
          if (e.target.value === "newest") next.delete("sort");
          else next.set("sort", e.target.value);
          startTransition(() => router.push(withQuery(basePath, next), { scroll: false }));
        }}
        className="rounded-lg border border-line bg-white px-3 py-2 font-medium max-sm:text-[1rem] hover:border-navy-900"
      >
        <option value="newest">Newest</option>
        <option value="price_asc">Price: low to high</option>
        <option value="price_desc">Price: high to low</option>
      </select>
    </label>
  );
}
