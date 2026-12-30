import Image from "next/image";

/** The makers' own logos, 160 pixels high. A brand without one shows its name only. */
const logos: Record<string, number> = { imou: 671, tiandy: 547 };

/** The brand name always stands next to the logo as text, so the picture itself has no alternative text. */
export function BrandLogo({ slug, className = "h-6" }: { slug: string; className?: string }) {
  const width = logos[slug];
  return width ? <Image src={`/brands/${slug}.webp`} alt="" width={width} height={160} sizes="160px" className={`w-auto shrink-0 ${className}`} /> : null;
}
