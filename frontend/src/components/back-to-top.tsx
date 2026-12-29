"use client";

import { useEffect, useRef } from "react";
import { Icon } from "./icons";

/** Appears after the first screen. */
export function BackToTop() {
  const ref = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const el = ref.current;
      if (!el) return;
      el.toggleAttribute("data-show", scrollY > innerHeight * 0.8);
    };
    const onScroll = () => { frame ||= requestAnimationFrame(update); };
    addEventListener("scroll", onScroll, { passive: true });
    update();
    return () => { removeEventListener("scroll", onScroll); cancelAnimationFrame(frame); };
  }, []);
  return (
    <button ref={ref} type="button" aria-label="Back to top" onClick={() => scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })} className="to-top fixed right-5 bottom-34 xl:right-6 xl:bottom-35 z-30 grid size-10 place-items-center rounded-md bg-white text-coal-950 shadow-md shadow-coal-950/20 hover:bg-mist">
      <Icon name="chevron" className="rotate-180" />
    </button>
  );
}
