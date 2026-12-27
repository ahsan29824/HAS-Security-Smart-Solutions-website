import Image from "next/image";
import Link from "next/link";
import { FaqSection } from "@/components/faq";
import { Hero } from "@/components/hero";
import { ProductGrid } from "@/components/product-card";
import { Reveal, RevealHeading } from "@/components/reveal";
import { getCategories, getFeatured, getProducts } from "@/lib/api";
import { categoryPhoto } from "@/lib/category-photo";
import { homeFaqs } from "@/lib/faqs";
import { pageMeta } from "@/lib/meta";
import { site } from "@/lib/site";

const title = "CCTV Cameras, Fire Alarm and Access Control in Karachi | HAS Security";
export const metadata = { ...pageMeta({ title, description: site.description, path: "/" }), title: { absolute: title } };

const steps = [
  { title: "We visit your site", text: "The survey is free. We mark where each device should go and how the cable will run." },
  { title: "You get a written quote", text: "One price for equipment, wiring and labour." },
  { title: "We install and test", text: "Our own team fits everything and checks it in front of you." },
  { title: "We show you how it works", text: "Mobile view set up, staff trained, and one number to call for service." },
];

export default async function HomePage() {
  const [categories, featured, access] = await Promise.all([
    getCategories(),
    getFeatured(),
    getProducts(new URLSearchParams({ category: "access-control-smart-locks", per_page: "4" })),
  ]);
  return (
    <>
      <h1 className="sr-only">HAS Security Smart Solutions: CCTV, fire alarm, access control, POS and automatic gates in Karachi</h1>

      <Hero />

      <section className="shell pt-12 lg:pt-20" aria-labelledby="categories-title">
        <RevealHeading id="categories-title" className="text-2xl font-semibold sm:text-3xl">Top categories</RevealHeading>
        <Reveal className="mt-5 grid grid-cols-2 gap-3 sm:mt-6 sm:gap-4 lg:grid-cols-4">
          {categories.map((c) => (
            <Link key={c.id} href={`/category/${c.slug}`} className="group relative flex h-48 flex-col overflow-hidden rounded-2xl bg-[#e9eff6] p-4 transition-colors duration-300 hover:bg-[#fdf0c4] sm:h-56 sm:rounded-3xl sm:p-5">
              <span className="leading-snug font-semibold sm:text-lg sm:leading-snug">{c.name}</span>
              <span className="mt-1 text-sm text-steel">{c.products_count} {c.products_count === 1 ? "product" : "products"}</span>
              <Image src={categoryPhoto(c.icon)} alt="" width={320} height={240} className="absolute right-2 bottom-2 h-[44%] w-[62%] object-contain sm:h-[52%] object-right-bottom mix-blend-multiply transition-transform duration-500 ease-soft group-hover:scale-108 sm:right-4 sm:bottom-3" />
            </Link>
          ))}
        </Reveal>
      </section>

      <ProductRow title="Popular products" href="/shop" link="View all products" products={featured} />

      <section className="shell pt-12 lg:pt-24" aria-labelledby="steps-title">
        <div className="relative isolate overflow-hidden rounded-3xl bg-navy-900 px-5 pt-52 pb-8 text-white sm:px-10 lg:px-14 lg:pt-16 lg:pb-14">
          <Image src="/banners/cctv.webp" alt="Two security cameras fitted on a wall with neat cabling" fill sizes="(min-width: 1280px) 1232px, 100vw" className="-z-20 object-cover object-[78%_0] max-lg:h-72!" />
          <span className="absolute inset-0 -z-10 bg-linear-to-t from-navy-900 from-35% to-navy-900/10 max-lg:h-72 lg:from-10% lg:to-navy-900/25" />
          <RevealHeading id="steps-title" className="max-w-[14ch] text-3xl sm:text-4xl">Need it installed too?</RevealHeading>
          <p className="mt-3 max-w-[36ch] text-white/85">Buy the equipment only, or let our own team fit it for you.</p>
          <Link href="/solutions" className="btn-gold mt-5 lg:mt-6">See what we install</Link>
          <ol className="mt-9 grid gap-y-6 lg:mt-32 lg:grid-cols-4 lg:gap-x-8">
            {steps.map((s, i) => (
              <li key={s.title} className="relative max-lg:pl-14">
                {i < steps.length - 1 && <span aria-hidden="true" className="absolute border-dotted border-white/50 max-lg:top-12 max-lg:-bottom-5 max-lg:left-[1.2rem] max-lg:border-l-2 lg:top-5 lg:-right-5 lg:left-14 lg:border-t-2" />}
                <span aria-hidden="true" className="grid size-10 place-items-center rounded-full bg-gold-bright font-semibold text-navy-950 max-lg:absolute max-lg:top-0 max-lg:left-0">{i + 1}</span>
                <h3 className="text-lg lg:mt-4">{s.title}</h3>
                <p className="mt-1 text-copy text-white/80">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mt-12 bg-mist py-10 lg:mt-24 lg:py-20">
        <Reveal className="shell grid gap-12 lg:grid-cols-2 lg:gap-10">
          <PhotoCard photo="pos" title="Billing counters" text="For shops, restaurants and pharmacies. We install the software and train your staff." href="/category/pos-systems" link="See POS equipment" focus="object-left" />
          <PhotoCard photo="gate" title="Automatic gates" text="We check the weight and size of your gate first, so the motor fits the job." href="/category/automatic-gate-barrier" link="See gate motors" focus="object-[70%_60%]" />
        </Reveal>
      </section>

      <ProductRow title="Locks and attendance" href="/category/access-control-smart-locks" link="View all" products={access.data} />

      <FaqSection title="Questions people ask us" faqs={homeFaqs} className="pt-12 lg:pt-24" />
    </>
  );
}

function PhotoCard({ photo, title, text, href, link, focus }: { photo: string; title: string; text: string; href: string; link: string; focus: string }) {
  return (
    <div className="group relative pb-24 sm:pb-16">
      <div className="relative ml-auto h-64 w-[92%] overflow-hidden rounded-2xl sm:h-80 sm:w-[82%]">
        <Image src={`/banners/${photo}.webp`} alt="" fill sizes="(min-width: 1024px) 520px, 90vw" className={`object-cover transition-transform duration-700 ease-soft group-hover:scale-[1.03] ${focus}`} />
      </div>
      <div className="absolute bottom-0 left-0 w-[17rem] rounded-xl bg-white p-6 shadow-xl shadow-navy-950/10 sm:w-80">
        <h2 className="text-xl font-semibold">{title}</h2>
        <p className="mt-2 text-copy text-steel">{text}</p>
        <Link href={href} className="mt-3 inline-block font-medium text-link underline underline-offset-4">{link}</Link>
      </div>
    </div>
  );
}

function ProductRow({ title, href, link, products }: { title: string; href: string; link: string; products: React.ComponentProps<typeof ProductGrid>["products"] }) {
  if (products.length === 0) return null;
  return (
    <section className="shell pt-12 lg:pt-24">
      <div className="mb-6 flex items-baseline justify-between gap-4">
        <RevealHeading className="text-2xl font-semibold sm:text-3xl">{title}</RevealHeading>
        <Link href={href} className="shrink-0 font-medium text-link hover:underline">{link}</Link>
      </div>
      <ProductGrid products={products} />
    </section>
  );
}
