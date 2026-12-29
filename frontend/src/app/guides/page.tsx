import Image from "next/image";
import Link from "next/link";
import { PageIntro } from "@/components/page-parts";
import { categoryPhoto } from "@/lib/category-photo";
import { guides } from "@/lib/guides";
import { pageMeta } from "@/lib/meta";

export const metadata = pageMeta({
  title: "Guides: CCTV, Fire Alarm, Access and Gates",
  description: "Short, plain guides that help you choose CCTV, fire alarms, door access and automatic gates before you spend money.",
  path: "/guides",
});

export default function GuidesPage() {
  return (
    <>
      <PageIntro title="Guides" text="Short and plain. Read one before you buy, and you will know what to ask for." trail={[{ name: "Guides", href: "/guides" }]} photo="kit" />
      <ul className="shell-wide grid gap-4 pt-5 sm:grid-cols-2 sm:gap-5 lg:gap-6">
        {guides.map((g) => (
          <li key={g.slug}>
            <Link href={`/guides/${g.slug}`} className="group panel flex h-full items-center gap-5 overflow-hidden p-5 transition-shadow duration-300 hover:shadow-lg hover:shadow-coal-950/10 sm:gap-8 sm:p-8">
              <span className="grid size-24 shrink-0 place-items-center rounded-full bg-[#e8eaea] p-4 lg:size-36 lg:p-6"><Image src={categoryPhoto(g.icon)} alt="" width={200} height={200} className="size-full min-h-0 object-contain transition-transform duration-500 ease-soft group-hover:scale-108" /></span>
              <span className="min-w-0">
                <span className="block font-display text-xl leading-tight font-medium lg:text-2xl">{g.title}</span>
                <span className="mt-2 block text-steel">{g.card}</span>
                <span className="mt-3 block font-medium underline underline-offset-4">Read guide</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
