import Image from "next/image";
import Link from "next/link";
import { site } from "@/lib/site";

export function JsonLd({ data }: { data: object }) {
  // "<" is escaped so product text can never close the script tag.
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", ...data }).replace(/</g, "\\u003c") }} />;
}

export type Crumb = { name: string; href: string };

export function Breadcrumbs({ trail }: { trail: Crumb[] }) {
  const all = [{ name: "Home", href: "/" }, ...trail];
  return (
    <nav aria-label="Breadcrumb" className="text-copy text-steel">
      <JsonLd data={{ "@type": "BreadcrumbList", itemListElement: all.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: `${site.url}${c.href === "/" ? "" : c.href}` })) }} />
      <ol className="flex flex-wrap gap-x-2">
        {all.map((c, i) => (
          <li key={c.href} className="flex gap-x-2">
            {i > 0 && <span aria-hidden="true">/</span>}
            {i === all.length - 1 ? <span aria-current="page">{c.name}</span> : <Link href={c.href} className="text-link hover:underline">{c.name}</Link>}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function PageIntro({ title, text, trail, photo }: { title: string; text?: string | null; trail: Crumb[]; photo?: string }) {
  return (
    <div className="overflow-hidden bg-mist">
      <div className="shell flex items-center justify-between gap-10">
        <div className="py-7 sm:py-11">
          <Breadcrumbs trail={trail} />
          <h1 className="mt-3 text-3xl sm:text-4xl">{title}</h1>
          {text && <p className="mt-3 max-w-[62ch] text-steel">{text}</p>}
        </div>
        {photo && (
          <div className="relative mr-6 hidden shrink-0 self-stretch md:block md:w-52 lg:mr-16 lg:w-64">
            <span className="absolute top-1/2 left-1/2 size-64 -translate-1/2 rounded-full bg-[#fdf3d3] lg:size-72" />
            <Image src={`/cutouts/${photo}.webp`} alt="" fill priority sizes="260px" className="object-contain py-5" />
          </div>
        )}
      </div>
    </div>
  );
}
