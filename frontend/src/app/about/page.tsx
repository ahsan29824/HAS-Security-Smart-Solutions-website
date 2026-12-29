import Image from "next/image";
import Link from "next/link";
import { Icon, WhatsAppIcon } from "@/components/icons";
import { PageIntro } from "@/components/page-parts";
import { Reveal } from "@/components/reveal";
import { getCategories } from "@/lib/api";
import { categoryPhoto } from "@/lib/category-photo";
import { pageMeta } from "@/lib/meta";
import { generalWhatsapp, site } from "@/lib/site";

export const metadata = pageMeta({
  title: "About Us: Security Company in Karachi",
  description: "HAS Security Smart Solutions supplies, installs and maintains security, fire, access control and network systems for homes and businesses in Karachi.",
  path: "/about",
});

/** In the order a customer meets them, from the first call to years later. */
const promises = [
  { when: "Before you buy", title: "Advice before products", text: "We look at your site first, then recommend only what it needs." },
  { when: "While we fit it", title: "Tidy, labelled work", text: "Cables are routed neatly and marked, so any future service is quick." },
  { when: "At handover", title: "You know how to use it", text: "We set up your mobile and show you and your staff each feature." },
  { when: "After that", title: "Help stays one call away", text: "Call or WhatsApp the same number for service, extra devices or changes." },
];

export default async function AboutPage() {
  const categories = await getCategories();
  return (
    <>
      <PageIntro title="About HAS Security" text={`${site.taglineUrdu}. One team for your cameras, alarms, doors, gates and network.`} trail={[{ name: "About us", href: "/about" }]} photo="kit" />
      <div className="shell grid items-center gap-10 pt-12 lg:grid-cols-2 lg:gap-16 lg:pt-20">
        <div className="relative pb-10 pl-6 sm:pl-10">
          <span className="absolute bottom-0 left-0 h-3/4 w-2/3 rounded-3xl bg-silver" />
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
            <Link href="/solutions" className="btn-dark">See what we install</Link>
            <a href={`tel:${site.phoneIntl}`} className="btn-line"><Icon name="phone" />{site.phone}</a>
          </div>
        </div>
      </div>

      <section className="shell pt-12 lg:pt-24">
        <div className="panel grid overflow-hidden sm:grid-cols-[15rem_1fr] lg:grid-cols-[20rem_1fr]">
          <div className="relative aspect-[5/6] bg-[#d3dade] sm:aspect-auto sm:min-h-72 lg:min-h-96"><Image src="/owner-portrait.webp" alt={`${site.owner}, owner of ${site.name}`} fill quality={88} sizes="(min-width: 1024px) 320px, (min-width: 640px) 240px, 92vw" className="object-cover object-top" /></div>
          <div className="self-center p-6 sm:p-8 lg:p-12">
            <h2 className="text-2xl sm:text-3xl">{site.owner}</h2>
            <p className="mt-1 text-lg">Owner, HAS Security</p>
            <p className="mt-4 max-w-[55ch] text-lg text-pretty text-steel">Have a question about a product, a site visit or a job we did for you? Call or send a WhatsApp message.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href={generalWhatsapp} target="_blank" rel="noopener" className="btn bg-[#0f8545] text-white hover:bg-[#0c6f39]"><WhatsAppIcon />WhatsApp</a>
              <a href={`tel:${site.phoneIntl}`} className="btn-line"><Icon name="phone" />{site.phone}</a>
            </div>
          </div>
        </div>
      </section>

      <section className="shell pt-4 sm:pt-5 lg:pt-6">
        <div className="grid overflow-hidden rounded-xl bg-coal-900 text-white md:grid-cols-[3fr_2fr]">
          <div className="p-6 sm:p-8 lg:p-12">
            <h2 className="text-2xl sm:text-3xl">What you can expect from us</h2>
            {/* The gold line is the cable, and each step is a point on it. */}
            <ol className="mt-7 lg:mt-9">
              {promises.map((p) => (
                <li key={p.title} className="group relative pb-7 pl-9 last:pb-0 sm:pl-11 lg:pb-8">
                  <span aria-hidden="true" className="absolute top-3 bottom-[-0.75rem] left-[0.4375rem] w-0.5 bg-[#dba520]/45 group-last:hidden" />
                  <span aria-hidden="true" className="absolute top-1 left-0 size-4 rounded-full border-[3px] border-[#dba520] bg-coal-900" />
                  <p className="text-copy leading-normal text-[#e9bf55]">{p.when}</p>
                  <h3 className="mt-0.5 text-lg lg:text-xl">{p.title}</h3>
                  <p className="mt-1 max-w-[52ch] text-white/75">{p.text}</p>
                </li>
              ))}
            </ol>
          </div>
          <div className="relative min-h-64 max-md:order-first sm:min-h-96"><Image src="/banners/installer.webp" alt="A technician on a ladder fitting a CCTV camera to the wall of a house" fill sizes="(min-width: 1280px) 500px, (min-width: 768px) 40vw, 92vw" className="object-cover object-[50%_16%] md:object-[60%_30%]" /></div>
        </div>
      </section>

      <section className="shell pt-12 lg:pt-24">
        <h2 className="text-2xl sm:text-3xl">What we work with</h2>
        <Reveal className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {categories.map((c) => (
            <Link key={c.id} href={`/solutions#${c.slug}`} className="group flex flex-col items-center gap-3 rounded-2xl bg-[#f5f5f4] p-4 text-center text-copy leading-snug font-medium transition-colors duration-300 hover:bg-[#eceeee] sm:p-6 sm:text-base">
              <Image src={categoryPhoto(c.icon)} alt="" width={200} height={160} className="h-24 w-full object-contain transition-transform duration-500 ease-soft group-hover:scale-105 sm:h-28" />{c.name}
            </Link>
          ))}
        </Reveal>
      </section>
    </>
  );
}
