"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { categoryPhoto } from "@/lib/category-photo";
import type { Category } from "@/lib/types";
import { Icon } from "./icons";
import { SearchBox } from "./search-box";

type Props = { categories: Category[] };

export function MobileMenu({ categories, links }: Props & { links: { href: string; label: string }[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const pathname = usePathname();
  useEffect(() => dialog.current?.close(), [pathname]);

  return (
    <div className="lg:hidden">
      <button type="button" aria-label="Open menu" onClick={() => dialog.current?.showModal()} className="grid size-10 place-items-center sm:size-11"><Icon name="menu" /></button>
      <dialog ref={dialog} aria-label="Menu" onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()} className="drawer m-0 ml-auto h-dvh max-h-none w-[min(22rem,88vw)] max-w-none overflow-y-auto bg-white backdrop:bg-coal-950/60">
        <div className="p-5">
          <div className="flex items-center justify-between">
            <span className="font-display text-xl font-semibold">Menu</span>
            <button type="button" aria-label="Close menu" onClick={() => dialog.current?.close()} className="grid size-11 place-items-center"><Icon name="close" /></button>
          </div>
          <div className="mt-3" onSubmit={() => dialog.current?.close()}><SearchBox /></div>
          <nav aria-label="Mobile" className="mt-3">
            {links.map((l) => <Link key={l.href} href={l.href} onClick={() => dialog.current?.close()} className="block border-b border-line py-3 text-lg font-medium">{l.label}</Link>)}
            <p className="mt-6 mb-1 font-display text-lg font-semibold">Categories</p>
            {categories.map((c) => (
              <Link key={c.id} href={`/category/${c.slug}`} className="flex items-center gap-3 py-2.5 leading-snug"><Image src={categoryPhoto(c.icon)} alt="" width={40} height={40} className="size-10 object-contain" /><span className="flex-1">{c.name}</span><span className="text-sm text-steel tabular-nums">{c.products_count}</span></Link>
            ))}
          </nav>
        </div>
      </dialog>
    </div>
  );
}
