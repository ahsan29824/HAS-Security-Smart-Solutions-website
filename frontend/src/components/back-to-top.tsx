"use client";

import { useEffect, useRef } from "react";
import { Icon } from "./icons";

/** Appears after the first screen. The ring around it fills as the page is read. */
export function BackToTop() {
  const ref = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const el = ref.current;
      if (!el) return;
      const total = document.documentElement.scrollHeight - innerHeight;
      el.style.setProperty("--read", String(total > 0 ? Math.min(1, scrollY / total) : 0));
      el.toggleAttribute("data-show", scrollY > innerHeight * 0.8);
    };
    const onScroll = () => { frame ||= requestAnimationFrame(update); };
    addEventListener("scroll", onScroll, { passive: true });
    update();
    return () => { removeEventListener("scroll", onScroll); cancelAnimationFrame(frame); };
  }, []);
  return (
    <button ref={ref} type="button" aria-label="Back to top" onClick={() => scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })} className="to-top fixed right-5 bottom-21 z-30 grid size-12 place-items-center rounded-full bg-white text-navy-950 shadow-lg shadow-navy-950/15 hover:bg-mist">
      <svg viewBox="0 0 48 48" className="absolute inset-0 -rotate-90" fill="none" strokeWidth="2.5" aria-hidden="true">
        <circle cx="24" cy="24" r="22" stroke="#dbe3ee" /><circle cx="24" cy="24" r="22" pathLength="1" className="read-ring" stroke="#d4af37" />
      </svg>
      <Icon name="chevron" className="rotate-180" />
    </button>
  );
}
