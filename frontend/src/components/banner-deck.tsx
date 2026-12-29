"use client";

import { getImageProps } from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { Logo } from "./icons";

type Banner = {
  art: string; title: React.ReactNode; text: React.ReactNode; link: string; href: string; button: string;
  /** Shows our logo above the title. */
  logo?: boolean; dark?: boolean;
};

const pale = "border border-coal-900 bg-[#efefef] text-coal-900 hover:bg-white";
const white = "bg-[#efefef] text-coal-900 hover:bg-white";
const blue = "bg-[#3d5afe] text-white hover:bg-[#2743e0]";
const grey = "bg-[#66696a] text-white hover:bg-coal-900";

const big = "block text-[1.75rem] leading-[1.2] sm:text-4xl md:text-2xl lg:text-3xl xl:text-5xl 2xl:text-[3.25rem]";
const mid = "block text-[1.375rem] leading-snug sm:text-3xl md:text-xl lg:text-2xl xl:text-[2.125rem]";
/** For product lines that are not in the online shop: opens the contact form with the product filled in. */
const ask = (product: string) => `/contact?interest=${encodeURIComponent(product)}`;

/** `art` names two pictures in public/deck: a wide one, and a tall one for phones with room for the text on top. */
const banners: Banner[] = [
  {
    art: "colorvu", link: "Explore the range", href: "/shop?brand=hikvision", button: pale,
    title: <><span className={`${big} underline-sketch mb-2 w-fit`}>Hikvision</span><span className={`${big} underline-sketch w-fit`}>ColorVu Series</span></>,
    text: <span className="font-semibold text-coal-950 xl:text-[1.625rem]">Full colour, even at night</span>,
  },
  {
    art: "discuss", logo: true, link: "Get a price", href: ask("Bosch CCS 1000 D discussion system"), button: pale,
    title: <><span className={big}>Discussion Systems</span><span className={mid}>Bosch CCS 1000 D</span></>,
    text: "Table microphones and one control unit, for meeting rooms and halls.",
  },
  {
    art: "acusense", link: "Explore Now", href: "/shop?brand=hikvision", button: "rounded-full bg-linear-to-r from-[#b01fc4] to-[#4a6fd8] text-white hover:brightness-110",
    title: <><span className="mb-3 block font-sans text-base font-normal xl:text-lg">Knows people and vehicles</span><span className={`${big} w-fit bg-linear-to-r from-[#d3211c] via-[#55595c] to-[#2f7fd6] bg-clip-text pb-1 font-normal text-transparent`}>AcuSense</span></>,
    text: <span className="font-display text-xl xl:text-2xl">Fewer false alarms from Hikvision cameras</span>,
  },
  {
    art: "tandem", dark: true, link: "Get a price", href: ask("Hikvision TandemVu PTZ camera"), button: white,
    title: <span className={`${big} font-semibold`}>PTZ Cameras</span>,
    text: <span className="xl:text-2xl xl:leading-snug">Turn, tilt and zoom over a wide area. Ask us for Hikvision TandemVu.</span>,
  },
  {
    art: "ezviz", logo: true, dark: true, link: "Get a price", href: ask("EZVIZ Wi-Fi smart home cameras"), button: blue,
    title: <span className={`${big} font-semibold`}>Smart Home<br />Cameras</span>,
    text: "Wi-Fi cameras for every room, on your mobile. Ask us for EZVIZ.",
  },
  {
    art: "battery", logo: true, dark: true, link: "Get a price", href: ask("EZVIZ battery camera"), button: white,
    title: <><span className="mb-3 block w-fit rounded-full bg-white/20 px-4 py-1.5 font-sans text-base font-normal xl:text-lg">Wi-Fi Battery Cameras</span><span className={`${big} font-semibold`}>No wires to run.</span></>,
    text: "Runs on battery, with solar as an option. Ask us for EZVIZ.",
  },
  {
    art: "confer", logo: true, link: "Get a price", href: ask("Bosch DICENTIS conference system"), button: grey,
    title: <><span className={big}>Conference Systems</span><span className="mt-2 block text-lg xl:text-2xl">Bosch DICENTIS</span></>,
    text: "Clear sound for boardrooms, councils and large halls.",
  },
  {
    art: "faceid", dark: true, link: "Shop Now", href: "/category/access-control-smart-locks", button: "rounded-full bg-white text-coal-900 hover:bg-silver",
    title: <><span className="mb-1 block font-sans text-lg font-normal xl:text-[1.625rem]">Look, and the door opens</span><span className={big}>Face Recognition Terminals</span></>,
    text: "Face, fingerprint and card terminals for doors and staff attendance.",
  },
  {
    art: "speakers", logo: true, link: "Get a price", href: ask("Public address loudspeakers"), button: pale,
    title: <span className={big}>Public Address Loudspeakers</span>,
    text: "Horn, column and ceiling speakers for mosques, schools, offices and factories.",
  },
  {
    art: "dash", logo: true, link: "Get a price", href: ask("Hikvision dashcam"), button: grey,
    title: <span className={`${big} font-semibold`}>Every trip,<br />on record.</span>,
    text: "Dashcams for cars, vans and trucks. Ask us for Hikvision.",
  },
];

/** The wide picture, or the tall one below 768px, where the deck stays as narrow as a phone so text and product never meet. Only the one in use is downloaded. */
function Art({ name, first }: { name: string; first: boolean }) {
  const common = { alt: "", quality: 88, loading: first ? "eager" : "lazy", fetchPriority: first ? "high" : undefined } as const;
  const wide = getImageProps({ ...common, src: `/deck/${name}-wide.webp`, width: 2760, height: 1240, sizes: "(min-width: 1392px) 1344px, 100vw" }).props;
  const { srcSet, ...tall } = getImageProps({ ...common, src: `/deck/${name}-tall.webp`, width: 1000, height: 1600, sizes: "100vw" }).props;
  return (
    <picture>
      <source media="(min-width: 48rem)" srcSet={wide.srcSet} sizes={wide.sizes} />
      <img {...tall} srcSet={srcSet} alt="" className="absolute inset-0 -z-10 size-full object-cover object-bottom md:object-right" />
    </picture>
  );
}

/** Homepage banners. Each one stays in view while the next slides over it, so they pile up like cards. */
export function BannerDeck() {
  const deck = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const slots = [...(deck.current?.children ?? [])] as HTMLElement[];
      let covering = 0; // how many later banners lie on top of this one, counting a partly arrived one as a fraction
      const shrink = slots.map(() => 0);
      for (let i = slots.length - 1; i >= 0; i--) {
        shrink[i] = covering;
        const left = slots[i].getBoundingClientRect().top - parseFloat(getComputedStyle(slots[i]).top);
        covering += Math.min(1, Math.max(0, 1 - left / slots[i].offsetHeight));
      }
      slots.forEach((slot, i) => slot.style.setProperty("--shrink", shrink[i].toFixed(3)));
    };
    const onScroll = () => { frame ||= requestAnimationFrame(update); };
    // The text of a banner fades in the first time that banner is properly on screen.
    const seen = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return;
      (e.target as HTMLElement).dataset.text = "in";
      seen.unobserve(e.target);
    }), { threshold: 0.15 });
    for (const slot of [...(deck.current?.children ?? [])] as HTMLElement[]) {
      if (slot.getBoundingClientRect().top < innerHeight * 0.6) continue;
      slot.dataset.text = "wait";
      seen.observe(slot);
    }
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    update();
    return () => {
      seen.disconnect();
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <section ref={deck} aria-label="What we sell and install" className="mx-auto w-full max-w-[29rem] space-y-6 px-4 pt-6 sm:px-6 md:max-w-[87rem] lg:space-y-12 lg:pt-8">
      {banners.map((b, i) => (
        <div key={b.art} className="deck-slot sticky top-[calc(4.75rem+var(--i)*0.4rem)] lg:top-[calc(4.6rem+var(--i)*0.8rem)]" style={{ "--i": i } as React.CSSProperties}>
          <article className={`deck-card relative isolate h-[max(31rem,(min(100vw,29rem)-2rem)*1.5,min(100svh-14rem,34rem))] overflow-hidden rounded-2xl shadow-[0_9px_18px_rgb(0_0_0/0.176)] md:h-[22rem] lg:h-[clamp(24rem,min(100svh-13rem,44vw),38rem)] ${b.dark ? "bg-coal-900 text-white" : "bg-white text-coal-900"}`}>
            <Art name={b.art} first={i === 0} />
            <div className="deck-text flex flex-col items-start p-6 sm:p-10 md:h-full md:w-[40%] md:justify-center md:py-6 md:pr-0 md:pl-8 lg:w-1/2 lg:pl-14 xl:pl-18">
              {b.logo && <div className="mb-4 lg:mb-9"><Logo light={b.dark} /></div>}
              <h2>{b.title}</h2>
              <div className={`mt-2 max-w-[34ch] text-pretty md:max-w-[25ch] md:text-sm lg:max-w-[34ch] lg:text-base xl:text-xl ${b.dark ? "text-white/90" : "text-[#3a4043]"}`}>{b.text}</div>
              <Link href={b.href} className={`btn mt-5 lg:mt-8 xl:px-7 xl:py-4 xl:text-lg ${b.button}`}>{b.link}</Link>
            </div>
          </article>
        </div>
      ))}
    </section>
  );
}
