"use client";

import Image from "./photo";
import { useState } from "react";
import { NoPhoto } from "./product-card";

export function Gallery({ images, name, icon }: { images: string[]; name: string; icon: string }) {
  const [active, setActive] = useState(0);
  if (images.length === 0) return <div className="aspect-[4/3] rounded-xl bg-mist"><NoPhoto icon={icon} /></div>;
  return (
    <div>
      <div className="relative aspect-[4/3] overflow-hidden panel">
        <Image src={images[active]} alt={images.length > 1 ? `${name}, picture ${active + 1} of ${images.length}` : name} fill priority quality={88} sizes="(min-width: 1600px) 720px, (min-width: 768px) 46vw, 94vw" className="object-contain p-3 lg:p-6" />
      </div>
      {images.length > 1 && (
        <div className="mt-3 flex flex-wrap gap-3">
          {images.map((src, i) => (
            <button key={src} type="button" aria-label={`Show picture ${i + 1}`} aria-pressed={i === active} onClick={() => setActive(i)} className="relative size-20 overflow-hidden rounded-xl border-2 border-transparent bg-mist transition-colors duration-200 hover:border-silver aria-pressed:border-coal-900">
              <Image src={src} alt="" fill sizes="80px" className="object-contain p-1.5 mix-blend-multiply" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
