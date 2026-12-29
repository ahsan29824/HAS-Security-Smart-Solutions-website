"use client";

import Image from "./photo";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { rupees } from "@/lib/site";
import type { Product } from "@/lib/types";
import { Icon } from "./icons";

export function SearchBox() {
  const router = useRouter();
  const id = useId();
  const box = useRef<HTMLFormElement>(null);
  const [term, setTerm] = useState("");
  const [open, setOpen] = useState(false);
  const [found, setFound] = useState<{ term: string; products: Product[] } | null>(null);
  const query = term.trim();

  useEffect(() => {
    if (query.length < 2) return;
    const abort = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/store/products?per_page=6&search=${encodeURIComponent(query)}`, { signal: abort.signal });
        if (res.ok) setFound({ term: query, products: (await res.json()).data });
      } catch {
        // A newer search replaced this one, or the network dropped. Enter still opens the shop search.
      }
    }, 250);
    return () => {
      clearTimeout(timer);
      abort.abort();
    };
  }, [query]);

  useEffect(() => {
    const onDown = (e: PointerEvent) => !box.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, []);

  const results = open && query.length >= 2 && found ? found : null;

  return (
    <form
      ref={box}
      role="search"
      className="relative"
      onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && e.relatedTarget && setOpen(false)}
      onSubmit={(e) => {
        e.preventDefault();
        setOpen(false);
        router.push(query ? `/shop?search=${encodeURIComponent(query)}` : "/shop");
      }}
    >
      <label htmlFor={id} className="sr-only">Search products</label>
      <input
        id={id} type="search" autoComplete="off" value={term} maxLength={100}
        placeholder="Search..."
        onChange={(e) => { setTerm(e.target.value); setOpen(true); }}
        onFocus={() => setOpen(true)}
        className="w-full rounded-md border border-line bg-page py-2.5 pr-13 pl-3 text-[1rem] lg:py-2 lg:text-sm lg:leading-[1.375rem] placeholder:text-[#5f6567]"
      />
      <button type="submit" aria-label="Search" className="absolute inset-y-0 right-0 grid w-12 place-items-center rounded-r-md text-coal-900 transition-colors duration-200 hover:bg-silver"><Icon name="search" /></button>
      {results && (
        <div className="absolute inset-x-0 top-full z-50 mt-2 overflow-hidden lg:right-auto lg:w-full lg:min-w-[28rem] rounded-xl border border-line bg-white shadow-xl shadow-coal-950/15">
          {results.products.length === 0 ? (
            <p className="p-4">Nothing matches “{results.term}”. Try a shorter word, such as camera or lock.</p>
          ) : (
            <ul>
              {results.products.map((p) => (
                <li key={p.id}>
                  <Link href={`/product/${p.slug}`} onClick={() => setOpen(false)} className="flex items-center gap-3 px-3 py-2 hover:bg-mist focus-visible:bg-mist">
                    {p.images[0] ? <Image src={p.images[0]} alt="" width={48} height={48} className="size-12 object-contain" /> : <span className="grid size-12 shrink-0 place-items-center rounded-lg bg-mist text-steel"><Icon name={p.category.icon} className="size-6" /></span>}
                    <span className="min-w-0 flex-1 truncate font-medium">{p.name}</span>
                    {p.price !== null && <span className="shrink-0 text-steel">{rupees(p.price)}</span>}
                  </Link>
                </li>
              ))}
              <li><button type="submit" className="w-full border-t border-line p-3 font-semibold text-link hover:bg-mist">See all results</button></li>
            </ul>
          )}
        </div>
      )}
    </form>
  );
}
