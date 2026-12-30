"use client";

import Image from "./photo";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState, type PointerEvent } from "react";
import { Icon } from "./icons";

export type Tile = { href: string; label: string; photo: string; note: string };
export type MenuItem = { href: string; label: string; panel?: { tiles: Tile[]; links: { href: string; label: string }[] } };

/** Tells the menu which brand page is open. On its own, because reading the address needs a Suspense boundary. */
function BrandWatcher({ onChange }: { onChange: (brand: string | null) => void }) {
  const brand = useSearchParams().get("brand");
  useEffect(() => onChange(brand), [brand, onChange]);
  return null;
}

const nameStyle = "relative flex items-center gap-1 px-1.5 py-4 leading-[1.5625rem] font-display text-base font-medium whitespace-nowrap transition-colors duration-200 after:absolute after:inset-x-0 after:bottom-0 after:h-[3px] after:bg-graphite after:transition-transform after:duration-300 after:ease-soft hover:text-graphite hover:after:scale-x-100 xl:gap-2 xl:px-[1.05rem] min-[90rem]:px-[1.6rem]";

/** The desktop menu. A panel opens when the mouse rests on its name, or with a click by touch and keyboard. */
export function MainMenu({ items }: { items: MenuItem[] }) {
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
  const toggle = (label: string, at: number) => {
    clearTimeout(timer.current);
    // A click just after the mouse opened the panel means "open", not "close".
    setOpen(open === label && at - openedAt.current > 500 ? null : label);
  };

  return (
    <div
      ref={box} className="flex"
      onPointerLeave={(e) => later(e, null, 220)}
      onBlur={(e) => e.relatedTarget && !e.currentTarget.contains(e.relatedTarget) && setOpen(null)}
    >
      <Suspense><BrandWatcher onChange={setBrand} /></Suspense>
      {items.map(({ href, label, panel }, i) => {
        const shown = open === label;
        const active = shown || href === current;
        const look = `${nameStyle} ${active ? "after:scale-x-100" : "after:scale-x-0"} ${shown ? "text-graphite" : ""}`;
        const id = `menu-${i}`;
        return (
          <div key={label} className={`flex ${panel?.tiles.length === 0 ? "relative" : ""}`} onPointerEnter={(e) => later(e, panel ? label : null, open ? 60 : 120)}>
            {panel ? (
              <button type="button" aria-expanded={shown} aria-controls={id} onClick={(e) => toggle(label, e.timeStamp)} className={look}>
                {label}<Icon name="chevron" className={`size-4 transition-transform duration-300 ${shown ? "rotate-180" : ""}`} />
              </button>
            ) : (
              <Link href={href} onClick={close} aria-current={href === current ? "page" : undefined} className={look}>{label}</Link>
            )}
            {panel && panel.tiles.length === 0 && (
              <ul id={id} hidden={!shown} className="menu-in absolute top-full left-0 min-w-60 border-t border-line bg-white py-3 shadow-xl shadow-coal-950/15">
                {panel.links.map((l) => <li key={l.label}><Link href={l.href} onClick={close} className="block px-6 py-2 hover:bg-mist">{l.label}</Link></li>)}
              </ul>
            )}
            {panel && panel.tiles.length > 0 && (
              <div id={id} hidden={!shown} className="menu-in absolute inset-x-0 top-full max-h-[calc(100dvh-10rem)] overflow-y-auto border-t border-line bg-white shadow-xl shadow-coal-950/15">
                <div className="shell py-9">
                  <ul className="grid grid-cols-3 gap-6 xl:grid-cols-4">
                    {panel.tiles.map((t) => (
                      <li key={t.href}>
                        <Link href={t.href} onClick={close} className="group flex h-full items-center gap-4 border border-line p-3.5 transition-colors duration-200 hover:border-graphite">
                          <Image src={t.photo} alt="" width={128} height={128} className="size-16 shrink-0 object-contain transition-transform duration-500 ease-soft group-hover:scale-108" />
                          <span className="min-w-0">
                            <span className="line-clamp-2 text-copy leading-snug">{t.label}</span>
                            <span className="mt-1 block text-copy text-steel">{t.note}</span>
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-6 flex flex-wrap gap-x-8 gap-y-2">
                    {panel.links.map((l) => <Link key={l.href} href={l.href} onClick={close} className="font-medium underline underline-offset-4 hover:text-graphite">{l.label}</Link>)}
                  </div>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
