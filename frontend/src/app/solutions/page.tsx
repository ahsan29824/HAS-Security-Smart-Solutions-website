import Image from "next/image";
import Link from "next/link";
import { Icon } from "@/components/icons";
import { JsonLd, PageIntro } from "@/components/page-parts";
import { Reveal } from "@/components/reveal";
import { getCategories } from "@/lib/api";
import { categoryPhoto } from "@/lib/category-photo";
import { pageMeta } from "@/lib/meta";
import { site } from "@/lib/site";

export const metadata = pageMeta({
  title: "Security System Installation in Karachi",
  description: "Supply, installation and maintenance of CCTV, fire alarm, access control, intercom, POS, automatic gates, networking and BMS across Karachi.",
  path: "/solutions",
});

export default async function SolutionsPage() {
  const categories = await getCategories();
  return (
    <>
      <JsonLd
        data={{
          "@type": "ItemList",
          name: "Solutions we supply and install",
          itemListElement: categories.map((c, i) => ({
            "@type": "ListItem",
            position: i + 1,
            item: { "@type": "Service", name: `${c.name} installation`, description: c.short_description ?? undefined, url: `${site.url}/solutions#${c.slug}`, areaServed: { "@type": "City", name: "Karachi" }, provider: { "@id": `${site.url}/#business` } },
          })),
        }}
      />
      <PageIntro title="Solutions we supply and install" text="Each system comes with a site survey, neat wiring, testing and a clear handover. Take one, or let us connect several into a single setup." trail={[{ name: "Solutions", href: "/solutions" }]} photo="rack" />
      <div className="shell space-y-6 pt-8 sm:space-y-8 lg:pt-14">
        {categories.map((c, i) => (
          <Reveal key={c.id}>
            <section id={c.slug} className={`group grid overflow-hidden rounded-3xl border border-line ${i % 2 ? "lg:grid-cols-[3fr_2fr]" : "lg:grid-cols-[2fr_3fr]"}`}>
              <div className={`grid place-items-center bg-[#f4f5f7] p-8 ${i % 2 ? "lg:order-last" : ""}`}>
                <Image src={categoryPhoto(c.icon)} alt={`${c.name}, installed by ${site.name}`} width={480} height={380} className="h-40 w-full object-contain transition-transform duration-700 ease-soft group-hover:scale-105 sm:h-60" />
              </div>
              <div className="p-6 sm:p-10">
                <h2 className="text-2xl sm:text-3xl">{c.name}</h2>
                <p className="mt-3 max-w-[60ch] text-steel">{c.description}</p>
                {c.includes.length > 0 && (
                  <ul className="mt-5 grid gap-x-8 gap-y-2.5 md:grid-cols-2">
                    {c.includes.map((x) => <li key={x} className="flex items-start gap-2.5 leading-snug"><span className="mt-px grid size-5 shrink-0 place-items-center rounded-full bg-gold-bright"><Icon name="check" className="size-3" /></span>{x}</li>)}
                  </ul>
                )}
                <div className="mt-7 flex flex-wrap gap-3">
                  <Link href={`/contact?interest=${encodeURIComponent(c.name)}`} className="btn-navy">Get free quote</Link>
                  <Link href={`/category/${c.slug}`} className="btn-line">Shop products</Link>
                </div>
              </div>
            </section>
          </Reveal>
        ))}
      </div>
    </>
  );
}
