import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon } from "@/components/icons";
import { Contents, PageIntro } from "@/components/page-parts";
import { ProductGrid } from "@/components/product-card";
import { StorageCalculator } from "@/components/storage-calculator";
import { getProducts } from "@/lib/api";
import { photoName } from "@/lib/category-photo";
import { guides, type GuideSection, type GuideTable } from "@/lib/guides";
import { pageMeta } from "@/lib/meta";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => guides.map(({ slug }) => ({ slug }));

const find = async ({ params }: Props) => { const { slug } = await params; return guides.find((g) => g.slug === slug) ?? notFound(); };

export async function generateMetadata(props: Props): Promise<Metadata> {
  const g = await find(props);
  return pageMeta({ title: g.metaTitle, description: g.description, path: `/guides/${g.slug}` });
}

export default async function GuidePage(props: Props) {
  const guide = await find(props);
  const { data: products } = await getProducts(new URLSearchParams({ category: guide.category, per_page: "4" }));
  const others = guides.filter((g) => g !== guide);
  return (
    <>
      <PageIntro title={guide.title} text={guide.text} trail={[{ name: "Guides", href: "/guides" }, { name: guide.title, href: `/guides/${guide.slug}` }]} photo={photoName(guide.icon)} />
      <div className="shell-wide grid gap-5 pt-5 lg:grid-cols-[18rem_1fr] lg:gap-6">
        <Contents sections={guide.sections}>
          <div className="mt-4 border-t border-line pt-4 max-lg:hidden">
            <h2 className="text-lg">More guides</h2>
            <ul className="mt-2">{others.map((g) => <li key={g.slug}><Link href={`/guides/${g.slug}`} className="block py-1.5 text-copy leading-snug text-steel hover:text-ink hover:underline">{g.title}</Link></li>)}</ul>
          </div>
        </Contents>
        <div className="min-w-0 space-y-5 lg:space-y-6">
          {guide.sections.map((s) => <Part key={s.id} section={s} />)}
          <section className="flex flex-wrap items-center justify-between gap-5 rounded-xl bg-coal-900 p-6 text-white sm:p-8">
            <div><h2 className="text-xl sm:text-2xl">Not sure what to choose?</h2><p className="mt-1.5 max-w-[56ch] text-white/75">We visit your site in Karachi, look at it with you and give you a written price. The visit is free.</p></div>
            <Link href="/contact" className="btn bg-white text-coal-900 hover:bg-silver">Book a free survey</Link>
          </section>
        </div>
      </div>
      {products.length > 0 && (
        <section className="shell-wide pt-10 lg:pt-16">
          <div className="mb-5 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
            <h2 className="text-2xl sm:text-3xl">From our shop</h2>
            <Link href={`/category/${guide.category}`} className="font-medium underline underline-offset-4 hover:text-graphite">See all</Link>
          </div>
          <ProductGrid products={products} row />
        </section>
      )}
    </>
  );
}

function Part({ section: s }: { section: GuideSection }) {
  return (
    <section id={s.id} className="panel p-5 sm:p-8">
      <h2 className="text-xl sm:text-2xl">{s.title}</h2>
      {s.text && <p className="mt-2.5 max-w-[72ch] text-steel">{s.text}</p>}
      {s.flow && (
        <ol className={`mt-6 grid gap-x-8 gap-y-3 ${s.flow.length === 4 ? "sm:grid-cols-2 xl:grid-cols-4" : "sm:grid-cols-3"}`}>
          {s.flow.map((f) => (
            <li key={f.title} className="flex items-center gap-4 rounded-xl bg-[#f5f5f4] p-4 sm:flex-col sm:items-start sm:p-5">
              <Image src={`/catalogue/${f.photo}.webp`} alt="" width={240} height={240} className="size-20 shrink-0 object-contain mix-blend-multiply sm:h-32 sm:w-full" />
              <div><h3 className="text-lg">{f.title}</h3><p className="mt-1 text-copy leading-snug text-steel">{f.text}</p></div>
            </li>
          ))}
        </ol>
      )}
      {s.table && <Table {...s.table} />}
      {s.list && (
        <ul className="mt-5 grid gap-x-10 gap-y-3 md:grid-cols-2">
          {s.list.map((x) => <li key={x} className="flex gap-3 leading-snug"><span className="mt-px grid size-5 shrink-0 place-items-center rounded-full bg-silver"><Icon name="check" className="size-3" /></span>{x}</li>)}
        </ul>
      )}
      {s.storage && <StorageCalculator />}
      {s.terms && (
        <dl className="mt-5 grid gap-x-10 gap-y-5 md:grid-cols-2">
          {s.terms.map((t) => <div key={t.word} className="border-t border-line pt-4"><dt className="font-display font-medium">{t.word}</dt><dd className="mt-1 text-steel">{t.meaning}</dd></div>)}
        </dl>
      )}
    </section>
  );
}

/** A comparison table. On phones each row becomes a small card, so nothing has to be scrolled sideways. */
function Table({ head, rows }: GuideTable) {
  return (
    <table className="mt-5 w-full text-left max-sm:block">
      <thead className="max-sm:sr-only"><tr className="border-b-2 border-coal-900">{head.map((h, i) => <th key={i} scope="col" className="py-3 pr-6 font-display font-medium first:pl-3">{h}</th>)}</tr></thead>
      <tbody className="max-sm:block max-sm:space-y-3">
        {rows.map((row) => (
          <tr key={row[0]} className="border-b border-line align-top max-sm:block max-sm:rounded-lg max-sm:border max-sm:p-4 sm:even:bg-mist">
            <th scope="row" className="py-3 pr-6 font-medium max-sm:block max-sm:p-0 max-sm:font-display sm:pl-3">{row[0]}</th>
            {row.slice(1).map((cell, i) => <td key={i} className="py-3 pr-6 text-steel max-sm:mt-1.5 max-sm:block max-sm:p-0"><span className="font-medium text-ink sm:hidden">{head[i + 1]}: </span>{cell}</td>)}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
