"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { categoryPhoto } from "@/lib/category-photo";
import { generalWhatsapp, site } from "@/lib/site";
import type { Category } from "@/lib/types";
import { AccountLink } from "./account-link";
import { Icon, WhatsAppIcon } from "./icons";
import { SearchBox } from "./search-box";

type MenuLink = { href: string; label: string };
type Props = { categories: Category[]; brands: MenuLink[]; help: MenuLink[] };

const row = "flex min-h-12 w-full items-center justify-between gap-3 text-lg font-medium";

/** A line that opens to show its links. Only one is open at a time, so the menu stays short. */
function Group({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <details name="mobile-menu" className="group/menu border-b border-line">
      <summary className={`${row} cursor-pointer list-none [&::-webkit-details-marker]:hidden`}>
        {label}<Icon name="chevron" className="size-5 text-steel transition-transform duration-200 group-open/menu:rotate-180" />
      </summary>
      <div className="pb-3">{children}</div>
    </details>
  );
}

export function MobileMenu({ categories, brands, help }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const pathname = usePathname();
  const close = () => dialog.current?.close();
  useEffect(() => dialog.current?.close(), [pathname]);

  const line = (href: string, label: string) => <Link href={href} onClick={close} className={`${row} border-b border-line`}>{label}</Link>;

  return (
    <div className="lg:hidden">
      <button type="button" aria-label="Open menu" onClick={() => dialog.current?.showModal()} className="grid size-10 place-items-center sm:size-11"><Icon name="menu" /></button>
      <dialog
        ref={dialog} aria-label="Menu"
        onClick={(e) => e.target === e.currentTarget && close()}
        onClose={(e) => e.currentTarget.querySelectorAll("details[open]").forEach((d) => d.removeAttribute("open"))}
        className="drawer m-0 ml-auto h-dvh max-h-none w-[min(22rem,88vw)] max-w-none overflow-hidden bg-white backdrop:bg-coal-950/60"
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center gap-2 px-5 pt-3">
            <span className="mr-auto font-display text-xl font-semibold">Menu</span>
            <div onClick={close}><AccountLink /></div>
            <button type="button" aria-label="Close menu" onClick={close} className="-mr-3 grid size-11 place-items-center"><Icon name="close" /></button>
          </div>
          <div className="px-5 pt-3 pb-1" onSubmit={close}><SearchBox /></div>
          <nav aria-label="Mobile" className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-3">
            {line("/shop", "Shop all products")}
            <Group label="Categories">
              {categories.map((c) => (
                <Link key={c.id} href={`/category/${c.slug}`} onClick={close} className="flex min-h-11 items-center gap-3 py-1 leading-snug"><Image src={categoryPhoto(c.icon)} alt="" width={32} height={32} className="size-8 object-contain" /><span className="flex-1">{c.name}</span></Link>
              ))}
            </Group>
            <Group label="Brands">
              <div className="grid grid-cols-2 gap-2">
                {brands.map((b) => <Link key={b.href} href={b.href} onClick={close} className="flex min-h-11 items-center rounded-lg bg-mist px-3">{b.label}</Link>)}
              </div>
            </Group>
            {line("/solutions", "Solutions")}
            <Group label="Help and about us">
              {help.map((l) => <Link key={l.href} href={l.href} onClick={close} className="flex min-h-11 items-center">{l.label}</Link>)}
            </Group>
            {line("/contact", "Contact us")}
          </nav>
          <div className="grid grid-cols-2 gap-2 border-t border-line px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
            <a href={`tel:${site.phoneIntl}`} className="btn-dark px-3"><Icon name="phone" />Call us</a>
            <a href={generalWhatsapp} target="_blank" rel="noopener" className="btn bg-[#0f8545] px-3 text-white hover:bg-[#0c6f39]"><WhatsAppIcon />WhatsApp</a>
          </div>
        </div>
      </dialog>
    </div>
  );
}
