"use client";

import Image from "next/image";
import { useState } from "react";

export function Gallery({ images, name }: { images: string[]; name: string }) {
  const [active, setActive] = useState(0);
  if (images.length === 0) return <div className="grid aspect-[4/3] place-items-center rounded-xl bg-mist text-steel">Photo coming soon</div>;
  return (
    <div>
      <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-[#f4f5f7]">
        <Image src={images[active]} alt={images.length > 1 ? `${name}, picture ${active + 1} of ${images.length}` : name} fill priority quality={88} sizes="(min-width: 1024px) 560px, 94vw" className="object-contain p-4 mix-blend-multiply sm:p-8" />
      </div>
      {images.length > 1 && (
        <div className="mt-3 flex flex-wrap gap-3">
          {images.map((src, i) => (
            <button key={src} type="button" aria-label={`Show picture ${i + 1}`} aria-pressed={i === active} onClick={() => setActive(i)} className="relative size-20 overflow-hidden rounded-xl border-2 border-transparent bg-[#f4f5f7] transition-colors duration-200 hover:border-line aria-pressed:border-gold-bright">
              <Image src={src} alt="" fill sizes="80px" className="object-contain p-1.5 mix-blend-multiply" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
