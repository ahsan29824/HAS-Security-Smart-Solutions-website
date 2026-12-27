import Image from "next/image";
import Link from "next/link";
import { Icon } from "@/components/icons";
import { PageIntro } from "@/components/page-parts";
import { Reveal } from "@/components/reveal";
import { getCategories } from "@/lib/api";
import { categoryPhoto } from "@/lib/category-photo";
import { pageMeta } from "@/lib/meta";
import { site } from "@/lib/site";

export const metadata = pageMeta({
  title: "About Us: Security Company in Karachi",
  description: "HAS Security Smart Solutions supplies, installs and maintains security, fire, access control and network systems for homes and businesses in Karachi.",
  path: "/about",
});

const promises = [
  { icon: "search", title: "Advice before products", text: "We look at your site first, then recommend only what it needs." },
  { icon: "network", title: "Tidy, labelled work", text: "Cables are routed neatly and marked, so any future service is quick." },
  { icon: "user", title: "You know how to use it", text: "We set up your mobile and show you and your staff each feature." },
  { icon: "phone", title: "Help after installation", text: "Call or WhatsApp the same number for service, extra devices or changes." },
];

export default async function AboutPage() {
  const categories = await getCategories();
  return (
    <>
      <PageIntro title="About HAS Security" text={`${site.taglineUrdu}. One team for your cameras, alarms, doors, gates and network.`} trail={[{ name: "About us", href: "/about" }]} photo="kit" />
      <div className="shell grid items-center gap-10 pt-12 lg:grid-cols-2 lg:gap-16 lg:pt-20">
        <div className="relative pb-10 pl-6 sm:pl-10">
          <span className="absolute bottom-0 left-0 h-3/4 w-2/3 rounded-3xl bg-gold-bright" />
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl"><Image src="/banners/cctv.webp" alt="Two CCTV cameras on an outside wall" fill sizes="(min-width: 1024px) 560px, 92vw" className="object-cover object-[80%_30%]" /></div>
        </div>
        <div>
          <h2 className="text-2xl sm:text-3xl">We keep homes and businesses in Karachi safe</h2>
          <div className="mt-4 max-w-[60ch] space-y-4 text-steel">
            <p>{site.name} is based in Karachi. We supply, install and maintain the systems that keep homes, shops, offices and factories safe and running.</p>
            <p>Our work covers CCTV, fire alarms, access control, door phones, POS counters, automatic gates, networking and complete ELV packages for buildings. Because one team handles all of it, your systems work together and you have one number to call.</p>
            <p>Buy equipment here and fit it yourself, or let us do the full job from survey to handover.</p>
          </div>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/solutions" className="btn-navy">See what we install</Link>
            <a href={`tel:${site.phoneIntl}`} className="btn-line"><Icon name="phone" />{site.phone}</a>
          </div>
        </div>
      </div>

      <section className="mt-14 bg-navy-900 py-12 text-white lg:mt-24 lg:py-18">
        <div className="shell">
          <h2 className="text-2xl sm:text-3xl">What you can expect from us</h2>
          <Reveal className="mt-8 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
            {promises.map((p) => (
              <div key={p.title}>
                <span className="grid size-13 place-items-center rounded-full bg-gold-bright text-navy-950"><Icon name={p.icon} className="size-6" /></span>
                <h3 className="mt-4 text-lg">{p.title}</h3>
                <p className="mt-1.5 text-white/75">{p.text}</p>
              </div>
            ))}
          </Reveal>
        </div>
      </section>

      <section className="shell pt-12 lg:pt-24">
        <h2 className="text-2xl sm:text-3xl">What we work with</h2>
        <Reveal className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {categories.map((c) => (
            <Link key={c.id} href={`/solutions#${c.slug}`} className="group flex flex-col items-center gap-3 rounded-2xl bg-[#f4f5f7] p-4 text-center text-copy leading-snug font-medium transition-colors duration-300 hover:bg-[#eceff4] sm:p-6 sm:text-base">
              <Image src={categoryPhoto(c.icon)} alt="" width={200} height={160} className="h-24 w-full object-contain transition-transform duration-500 ease-soft group-hover:scale-105 sm:h-28" />{c.name}
            </Link>
          ))}
        </Reveal>
      </section>
    </>
  );
}
