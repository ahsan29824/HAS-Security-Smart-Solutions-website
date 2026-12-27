"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Lets content rise into place the first time it is scrolled to. The page is complete without it:
 * only content that is still below the screen when the page opens is hidden, so nothing ever flickers.
 */
function useReveal<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < innerHeight) return;
    el.dataset.reveal = "wait";
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      el.dataset.reveal = "in";
      observer.disconnect();
    }, { rootMargin: "0px 0px -8% 0px" });
    observer.observe(el);
    return () => { observer.disconnect(); delete el.dataset.reveal; };
  }, []);
  return ref;
}

/** Its direct children rise one after another. */
export function Reveal({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div ref={useReveal<HTMLDivElement>()} className={`reveal ${className}`}>{children}</div>;
}

/** A heading whose words rise one after another. */
export function RevealHeading({ children, id, className = "" }: { children: string; id?: string; className?: string }) {
  return <h2 ref={useReveal<HTMLHeadingElement>()} id={id} className={`reveal ${className}`}><Words text={children} /></h2>;
}

export const Words = ({ text }: { text: string }) =>
  text.split(" ").flatMap((word, i) => [i ? " " : "", <span key={i} className="word" style={{ "--i": i } as React.CSSProperties}>{word}</span>]);
