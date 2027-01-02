import Image from "next/image";
import Link from "next/link";
import { PageIntro } from "@/components/page-parts";
import { Reveal } from "@/components/reveal";
import { BrandLogo } from "@/components/brand-logo";
import { getCategories, getFilters } from "@/lib/api";
import { inMenuOrder } from "@/lib/brands";
import { categoryPhoto } from "@/lib/category-photo";
import { pageMeta } from "@/lib/meta";

export const metadata = pageMeta({
  title: "Security Brands We Supply in Karachi",
  description: "Hikvision, Dahua, Imou, Tiandy, EZVIZ, Bosch and ITC equipment. See what we supply from each brand in Karachi.",
  path: "/brands",
});

const about: Record<string, { text: string; photo: string }> = {
  hikvision: { text: "Cameras, recorders, access control, displays and network switches.", photo: "/deck/colorvu-wide.webp" },
  bosch: { text: "Public address, voice evacuation and conference systems.", photo: "/deck/discuss-wide.webp" },
  itc: { text: "Speakers, amplifiers and conference units for every zone.", photo: "/deck/speakers-wide.webp" },
  ezviz: { text: "Wi-Fi, battery and 4G cameras for the home.", photo: "/deck/ezviz-wide.webp" },
  dahua: { text: "HD and IP cameras, DVRs, NVRs and complete camera packages.", photo: "/catalogue/dahuacams.webp" },
  imou: { text: "Wi-Fi, solar and 4G cameras and video doorbells for the home.", photo: "/catalogue/imou.webp" },
  tiandy: { text: "IP cameras, recorders and PoE switches for homes and offices.", photo: "/catalogue/tiandy.webp" },
  "electro-voice": { text: "Speakers and microphones for halls and live events.", photo: "/deck/speakers-wide.webp" },
  dynacord: { text: "Amplifiers, mixers and audio processors.", photo: "/deck/speakers-wide.webp" },
  avonic: { text: "Cameras and tracking for conference rooms.", photo: "/deck/confer-wide.webp" },
};

const card = "group flex h-full flex-col overflow-hidden rounded-xl border border-line bg-white transition-shadow duration-300 hover:shadow-lg hover:shadow-coal-950/10";

function Card({ slug, name, text, note, photo, href }: { slug: string; name: string; text: string; note: string; photo: string; href: string }) {
  const banner = photo.startsWith("/deck/");
  return (
    <Link href={href} className={card}>
      <span className="relative block aspect-[16/10] overflow-hidden border-b border-line bg-[#f5f5f4]">
        <Image src={photo} alt="" fill sizes="(min-width: 1024px) 400px, (min-width: 640px) 48vw, 94vw" className={`transition-transform duration-700 ease-soft group-hover:scale-104 ${banner ? "object-cover object-[92%_50%]" : "object-contain p-6 mix-blend-multiply"}`} />
      </span>
      <span className="flex flex-1 flex-col p-5 sm:p-6">
        <span className="flex items-center justify-between gap-4">
          <span className="font-display text-2xl font-semibold">{name}</span>
          <BrandLogo slug={slug} />
        </span>
        <span className="mt-1.5 text-steel">{text}</span>
        <span className="mt-auto pt-4 font-medium underline underline-offset-4">{note}</span>
      </span>
    </Link>
  );
}

export default async function BrandsPage() {
  const [{ brands }, categories] = await Promise.all([getFilters(), getCategories()]);
  return (
    <>
      <PageIntro title="Brands" text="Names we supply and install. Buy them in the shop, or ask us for a price." trail={[{ name: "Brands", href: "/brands" }]} photo="bullet" />
      <div className="shell-wide">
        <Reveal className="grid gap-4 pt-5 sm:grid-cols-2 sm:gap-5 lg:gap-6 xl:grid-cols-4">
          {inMenuOrder([...brands].sort((a, b) => b.products_count - a.products_count)).map((b) => {
            const { text, photo } = about[b.slug] ?? { text: "Available in our online shop.", photo: "/cutouts/kit.webp" };
            return <Card key={b.slug} slug={b.slug} name={b.name} text={text} note={`${b.products_count} ${b.products_count === 1 ? "product" : "products"} in the shop`} photo={photo} href={`/shop?brand=${b.slug}`} />;
          })}
        </Reveal>
        <section className="pt-10 lg:pt-16">
          <h2 className="text-2xl sm:text-3xl">Shop by type instead</h2>
          <p className="mt-2 max-w-[70ch] text-steel">For alarms, locks, gates and POS we choose the make that fits your site and budget.</p>
          <ul className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {categories.map((c) => (
              <li key={c.id}>
                <Link href={`/category/${c.slug}`} className="group panel flex h-full items-center gap-3 p-3.5 leading-snug transition-colors duration-200 hover:border-graphite max-sm:flex-col max-sm:text-center sm:gap-4">
                  <Image src={categoryPhoto(c.icon)} alt="" width={128} height={128} className="size-16 shrink-0 object-contain transition-transform duration-500 ease-soft group-hover:scale-108" />
                  <span className="text-copy font-medium">{c.name}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
