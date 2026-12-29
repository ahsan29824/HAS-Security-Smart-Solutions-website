"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** A box with buttons or fields that matter most on the page, such as the product buttons or a form. While it is on screen, the floating WhatsApp and Ask buttons step aside so they never cover it. */
export function BuyBox({ children, className }: { children: ReactNode; className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const seen = new IntersectionObserver(([entry]) => { document.body.toggleAttribute("data-buying", entry.isIntersecting); });
    seen.observe(box.current!);
    return () => { seen.disconnect(); document.body.removeAttribute("data-buying"); };
  }, []);
  return <div ref={box} className={className}>{children}</div>;
}
