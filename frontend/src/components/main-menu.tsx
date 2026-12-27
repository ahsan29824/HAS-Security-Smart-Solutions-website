"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState, type PointerEvent } from "react";
import { categoryPhoto } from "@/lib/category-photo";
import type { Category } from "@/lib/types";
import { Icon } from "./icons";

export type Tile = { href: string; label: string; photo: string };
export type MenuItem = {
  href: string; label: string;
  panel?: { tiles: Tile[]; title: string; text: string; links: { href: string; label: string }[] };
};

/** Tells the menu which brand page is open. On its own, because reading the address needs a Suspense boundary. */
function BrandWatcher({ onChange }: { onChange: (brand: string | null) => void }) {
  const brand = useSearchParams().get("brand");
  useEffect(() => onChange(brand), [brand, onChange]);
  return null;
}

const CATEGORIES = "categories";

/** The desktop menu. A panel opens when the mouse rests on its name, or with its button by touch and keyboard. */
export function MainMenu({ categories, items }: { categories: Category[]; items: MenuItem[] }) {
  const [open, setOpen] = useState<string | null>(null);
  const [brand, setBrand] = useState<string | null>(null);
  const pathname = usePathname();
  const box = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const openedAt = useRef(0);
  const current = pathname === "/shop" && brand ? `/shop?brand=${brand}` : pathname;

  useEffect(() => {
    if (!open) return;
    const onDown = (e: globalThis.PointerEvent) => !box.current?.contains(e.target as Node) && setOpen(null);
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      box.current?.querySelector<HTMLElement>('[aria-expanded="true"]')?.focus();
      setOpen(null);
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);
  useEffect(() => () => clearTimeout(timer.current), []);

  const later = (e: PointerEvent, next: string | null, wait: number) => {
    if (e.pointerType !== "mouse") return;
    clearTimeout(timer.current);
    timer.current = setTimeout(() => { openedAt.current = performance.now(); setOpen(next); }, wait);
  };
  const close = () => { clearTimeout(timer.current); setOpen(null); };
  const toggle = (id: string) => {
    clearTimeout(timer.current);
    // A click just after the mouse opened the panel means "open", not "close".
    setOpen(open === id && performance.now() - openedAt.current > 500 ? null : id);
  };
  const panel = (id: string) => ({
    id: `menu-${id}`, hidden: open !== id,
    className: "menu-in absolute inset-x-0 top-full border-t border-line bg-white text-navy-950 shadow-xl shadow-navy-950/15",
  });
  const chevron = (id: string) => <Icon name="chevron" className={`size-4 transition-transform duration-300 ${open === id ? "rotate-180" : ""}`} />;

  return (
    <div
      ref={box} className="flex items-stretch"
      onPointerLeave={(e) => later(e, null, 220)}
      onBlur={(e) => e.relatedTarget && !e.currentTarget.contains(e.relatedTarget) && setOpen(null)}
    >
      <Suspense><BrandWatcher onChange={setBrand} /></Suspense>

      <button
        type="button" aria-expanded={open === CATEGORIES} aria-controls={`menu-${CATEGORIES}`}
        onPointerEnter={(e) => later(e, CATEGORIES, open ? 60 : 120)} onClick={() => toggle(CATEGORIES)}
        className="flex items-center gap-2.5 bg-gold-bright px-5 font-semibold text-navy-950 transition-colors duration-200 hover:bg-gold"
      >
        <Icon name="grid" />Top categories{chevron(CATEGORIES)}
      </button>
      <div {...panel(CATEGORIES)}>
        <div className="shell grid grid-cols-4 gap-4 py-7">
          {categories.map((c) => (
            <Link key={c.id} href={`/category/${c.slug}`} onClick={close} className="group flex items-center gap-4 rounded-xl border border-line p-3 transition duration-200 hover:border-gold hover:shadow-md hover:shadow-navy-950/8">
              <Image src={categoryPhoto(c.icon)} alt="" width={128} height={128} className="size-16 shrink-0 object-contain transition-transform duration-500 ease-soft group-hover:scale-110" />
              <span className="min-w-0">
                <span className="block leading-snug font-medium">{c.name}</span>
                <span className="mt-0.5 block text-sm text-steel">{c.products_count} {c.products_count === 1 ? "item" : "items"}</span>
              </span>
            </Link>
          ))}
        </div>
      </div>

      <div className="ml-2 flex">
        {items.map((item) => {
          const active = item.href === current;
          return (
            <div key={item.href} className="flex" onPointerEnter={(e) => later(e, item.panel ? item.href : null, open ? 60 : 120)}>
              <div className={`relative mx-3 flex items-center after:absolute after:inset-x-0 after:bottom-0 after:h-[3px] after:origin-left after:rounded-t-full after:bg-gold-bright after:transition-transform after:duration-300 after:ease-soft hover:after:scale-x-100 xl:mx-4 ${active || open === item.href ? "after:scale-x-100" : "after:scale-x-0"}`}>
                <Link href={item.href} onClick={close} aria-current={active ? "page" : undefined} className="py-3.5 font-medium text-white/85 transition-colors duration-200 hover:text-white aria-[current]:text-white">{item.label}</Link>
                {item.panel && (
                  <button type="button" aria-label={`${item.label} menu`} aria-expanded={open === item.href} aria-controls={`menu-${item.href}`} onClick={() => toggle(item.href)} className="-mr-1.5 grid h-full w-7 place-items-center text-white/85 hover:text-white">{chevron(item.href)}</button>
                )}
              </div>
              {item.panel && (
                <div {...panel(item.href)}>
                  <div className="shell flex gap-6 py-7">
                    <ul className="flex flex-wrap gap-x-4 gap-y-5">
                      {item.panel.tiles.map((t) => (
                        <li key={t.href} className="w-36">
                          <Link href={t.href} onClick={close} className="group block text-center">
                            <span className="block h-28 overflow-hidden rounded-xl bg-[#eef1f6] p-3 transition duration-300 ease-soft group-hover:-translate-y-1 group-hover:bg-[#fdf3d3] group-hover:shadow-lg group-hover:shadow-navy-950/10">
                              <Image src={t.photo} alt="" width={256} height={192} className="size-full object-contain mix-blend-multiply" />
                            </span>
                            <span className="mt-2.5 block text-sm leading-snug font-medium">{t.label}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                    <div className={`ml-auto min-w-64 flex-1 self-stretch rounded-2xl bg-navy-900 p-6 text-white ${item.panel.tiles.length > 2 ? "max-w-sm" : ""}`}>
                      <p className="text-lg leading-snug font-semibold">{item.panel.title}</p>
                      <p className="mt-2 text-white/75">{item.panel.text}</p>
                      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3">
                        {item.panel.links.map((l, i) => <Link key={l.href} href={l.href} onClick={close} className={i ? "font-medium text-gold-bright underline-offset-4 hover:underline" : "btn-gold"}>{l.label}</Link>)}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
