"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";

const KEY = "has-cookies-seen";
const listeners = new Set<() => void>();
const subscribe = (f: () => void) => { listeners.add(f); return () => { listeners.delete(f); }; };
let closed = false;
const seen = () => {
  try { return closed || localStorage.getItem(KEY) === "1"; } catch { return closed; }
};

/** Says what we store. The site has no tracking or advertising cookies, so there is nothing to accept or refuse. */
export function CookieNotice() {
  const hide = useSyncExternalStore(subscribe, seen, () => true);
  if (hide) return null;
  const close = () => {
    closed = true;
    try { localStorage.setItem(KEY, "1"); } catch { /* Storage is blocked: hidden until the next page load. */ }
    listeners.forEach((f) => f());
  };
  return (
    <section aria-label="Cookies" className="fixed inset-x-0 bottom-0 z-20 bg-white py-3 pr-20 pl-4 text-sm shadow-[0_-2px_10px_rgb(0_0_0/0.1)] xl:pr-60">
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-x-4 sm:justify-center sm:gap-x-8">
        <p>We use cookies only to keep you logged in and to remember your cart and wishlist. <Link href="/privacy" className="underline">Privacy policy</Link></p>
        <button type="button" onClick={close} className="shrink-0 rounded-full border border-coal-900 px-4 py-1.5 font-display hover:bg-mist">OK</button>
      </div>
    </section>
  );
}
