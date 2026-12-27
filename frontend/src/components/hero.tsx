"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Icon } from "./icons";
import { Words } from "./reveal";

/** How long a slide stays. The line under the open tab fills in the same time (.tab-timer). */
const SLIDE_TIME = 6500;

const slides = [
  { icon: "cctv", tab: "CCTV", photo: "bullet", title: "CCTV cameras for your home, shop or factory", text: "Hikvision and Dahua cameras, fitted by our team and set up on your phone.", link: "See cameras", href: "/category/cctv-surveillance" },
  { icon: "fire", tab: "Fire alarm", photo: "firepanel", title: "Fire alarm systems that warn everyone early", text: "Panels, detectors, call points and sirens for offices, schools and warehouses.", link: "See fire alarms", href: "/category/fire-alarm-safety" },
  { icon: "access", tab: "Access control", photo: "smartlock", title: "Smart locks and staff attendance", text: "Open doors by fingerprint, face, card or code, and see who came in and when.", link: "See locks and readers", href: "/category/access-control-smart-locks" },
  { icon: "pos", tab: "POS", photo: "pos", title: "A complete billing counter for your shop", text: "Touch screen, printer, scanner and cash drawer, with the software installed.", link: "See POS equipment", href: "/category/pos-systems" },
  { icon: "gate", tab: "Gates", photo: "boom", title: "Automatic gates and parking barriers", text: "Sliding and swing motors and boom barriers, opened by remote.", link: "See gate systems", href: "/category/automatic-gate-barrier" },
];

export function Hero() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => setActive((n) => (n + 1) % slides.length), SLIDE_TIME);
    return () => clearInterval(timer);
  }, [paused]);

  const go = (n: number) => { setActive((n + slides.length) % slides.length); setPaused(true); };
  const slide = slides[active];
  const arrow = "absolute z-10 grid place-items-center rounded-full bg-white transition duration-200 hover:bg-gold-bright active:scale-95";
  // On phones the arrows sit beside the button, so they never cover the picture.
  const arrows = (small: boolean) => ([["Previous", -1, "rotate-90"], ["Next", 1, "-rotate-90"]] as const).map(([label, step, turn]) => (
    <button
      key={label} type="button" aria-label={label} onClick={() => go(active + step)}
      className={`${arrow} ${small ? `bottom-0 size-12 border border-line sm:hidden ${step < 0 ? "left-0" : "right-0"}` : `top-1/2 size-14 -translate-y-1/2 shadow-lg shadow-navy-950/15 max-sm:hidden ${step < 0 ? "-left-7" : "-right-7"}`}`}
    ><Icon name="chevron" className={turn} /></button>
  ));

  return (
    <section aria-roledescription="carousel" aria-label="What we install" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} className="overflow-x-clip">
      <div className="shell grid items-center gap-10 pt-7 sm:gap-6 sm:pt-12 lg:grid-cols-[1fr_1.05fr] lg:gap-10 lg:pt-14">
        <div className="relative order-2 max-sm:text-center lg:order-none" aria-live={paused ? "polite" : "off"}>
          <div key={active} className="slide-text">
          <h2 className="text-3xl font-semibold max-sm:min-h-[2.5em] max-sm:content-end sm:text-[2.75rem] lg:min-h-[3.75em] lg:content-end"><Words text={slide.title} /></h2>
          <p className="mt-2.5 max-w-[44ch] max-sm:mx-auto max-sm:min-h-[4.9em] max-sm:max-w-[34ch] sm:mt-4 text-steel sm:min-h-[3.3em] sm:text-lg">{slide.text}</p>
          <Link href={slide.href} className="btn-navy mt-3 max-sm:h-12 max-sm:rounded-full max-sm:px-7 sm:mt-6 sm:px-6 sm:py-4">{slide.link}</Link>
          </div>
          {arrows(true)}
        </div>
        <div className="relative mx-auto aspect-square w-full max-w-[15.5rem] sm:max-w-[29rem]">
          <span className="absolute -inset-[7%] rounded-full border border-line/70" />
          <span className="absolute inset-0 rounded-full border border-line" />
          <span className="absolute inset-[9%] rounded-full bg-mist" />
          <span className="absolute inset-[20%] rounded-full bg-[#fdf3d3]" />
          <div aria-hidden="true" className="orbit absolute -inset-[7%]">
            {["dome", "smoke", "remote", "wifi"].map((photo, i) => (
              <span key={photo} className="absolute inset-0" style={{ rotate: `${i * 90 + 40}deg` }}>
                <span className="absolute top-0 left-1/2 size-12 -translate-1/2 sm:size-16" style={{ rotate: `${-i * 90 - 40}deg` }}>
                  <span className="orbit-item grid size-full place-items-center rounded-full border border-line bg-white p-2 sm:p-3"><Image src={`/cutouts/${photo}.webp`} alt="" width={96} height={96} className="size-full object-contain" /></span>
                </span>
              </span>
            ))}
          </div>
          <div className="hero-float absolute inset-0">
            {slides.map((s, i) => (
              <Image key={s.photo} src={`/cutouts/${s.photo}.webp`} alt="" fill priority={i === 0} quality={88} sizes="460px" className={`object-contain p-[13%] transition duration-700 ease-soft ${i === active ? "" : "translate-x-8 scale-90 opacity-0"}`} />
            ))}
          </div>
          {arrows(false)}
        </div>
      </div>

      <div className="shell mt-10 lg:mt-14">
        <div className="relative">
          <svg aria-hidden="true" className="absolute inset-x-0 top-10 hidden h-[calc(100%-4rem)] w-full overflow-visible lg:block">
            <rect width="100%" height="100%" rx="64" className="flow" fill="none" stroke="#b3bfd0" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
          <div className="relative grid grid-cols-5 lg:px-24">
            {slides.map((s, i) => (
              <button key={s.tab} type="button" aria-pressed={i === active} onClick={() => go(i)} className="group flex flex-col items-center">
                <span className="rounded-full bg-white lg:px-4">
                  <span className={`grid size-13 place-items-center rounded-full border transition duration-500 ease-soft sm:size-20 ${i === active ? "border-gold-bright bg-gold-bright text-navy-950" : "border-line bg-white text-[#5d6c82] group-hover:border-navy-900 group-hover:text-navy-950"}`}>
                    <Icon name={s.icon} className="size-6 sm:size-9" />
                  </span>
                </span>
                <span className={`mt-2.5 text-xs leading-tight font-medium transition-colors duration-300 sm:mt-3 sm:text-base ${i === active ? "text-navy-950" : "text-steel group-hover:text-navy-950"}`}>{s.tab}</span>
                <span className="mt-2 h-[3px] w-9 overflow-hidden rounded-full sm:w-14">
                  {i === active && <span key={String(paused)} className={`block h-full origin-left rounded-full bg-navy-900 ${paused ? "" : "tab-timer"}`} />}
                </span>
              </button>
            ))}
          </div>
          <div className="relative mt-5 flex justify-center sm:mt-7">
            <span className="bg-white max-sm:w-full lg:px-5"><Link href="/contact" className="btn-gold max-sm:w-full sm:h-12 sm:px-7">Book a free site survey</Link></span>
          </div>
        </div>
      </div>
    </section>
  );
}
