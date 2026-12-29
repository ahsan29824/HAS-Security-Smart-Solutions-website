import type { Metadata } from "next";
import { Contents, JsonLd, PageIntro } from "@/components/page-parts";
import { Icon } from "@/components/icons";
import { getCategories } from "@/lib/api";
import { categoryFaqs, homeFaqs } from "@/lib/faqs";
import { pageMeta } from "@/lib/meta";

export const metadata: Metadata = pageMeta({
  title: "Questions About CCTV, Alarms, Gates and More",
  description: "Answers about free site surveys, payment, cameras, recording days, fire alarms, door access, gate motors, POS and networking in Karachi.",
  path: "/faq",
});

export default async function FaqPage() {
  const categories = await getCategories();
  const groups = [
    { id: "ordering", title: "Surveys, orders and payment", faqs: homeFaqs },
    ...categories.filter((c) => categoryFaqs[c.icon]).map((c) => ({ id: c.slug, title: c.name, faqs: categoryFaqs[c.icon] })),
  ];
  return (
    <>
      <JsonLd data={{ "@type": "FAQPage", mainEntity: groups.flatMap((g) => g.faqs).map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }} />
      <PageIntro title="Questions and answers" text="What people ask us before they buy, and after the work is done." trail={[{ name: "Questions", href: "/faq" }]} photo="video" />
      <div className="shell-wide grid gap-5 pt-5 lg:grid-cols-[20rem_1fr] lg:gap-6">
        <Contents sections={groups} />
        <div className="space-y-5">
          {groups.map((g, group) => (
            <section key={g.id} id={g.id} className="panel px-5 pt-5 pb-1 sm:px-8 sm:pt-7">
              <h2 className="text-xl sm:text-2xl">{g.title}</h2>
              <div className="mt-2 divide-y divide-line">
                {g.faqs.map((f, i) => (
                  <details key={f.q} open={group === 0 && i === 0} className="faq group">
                    <summary className="flex list-none items-center justify-between gap-5 py-4 font-medium hover:text-graphite [&::-webkit-details-marker]:hidden">
                      {f.q}
                      <span className="grid size-8 shrink-0 place-items-center rounded-full bg-mist text-coal-950 transition duration-300 ease-soft group-open:rotate-180 group-open:bg-silver"><Icon name="chevron" className="size-4" /></span>
                    </summary>
                    <p className="max-w-[70ch] pr-12 pb-5 text-steel">{f.a}</p>
                  </details>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    </>
  );
}
