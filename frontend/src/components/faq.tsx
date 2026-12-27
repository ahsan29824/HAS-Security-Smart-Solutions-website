import type { Faq } from "@/lib/faqs";
import { generalWhatsapp } from "@/lib/site";
import { Icon, WhatsAppIcon } from "./icons";
import { JsonLd } from "./page-parts";

export function FaqSection({ title, faqs, className = "" }: { title: string; faqs: Faq[]; className?: string }) {
  return (
    <section className={`shell grid gap-x-16 gap-y-6 lg:grid-cols-[1fr_1.7fr] ${className}`}>
      <JsonLd data={{ "@type": "FAQPage", mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }} />
      <div>
        <h2 className="text-2xl sm:text-3xl">{title}</h2>
        <p className="mt-3 max-w-[36ch] text-steel">Something else on your mind? Send it to us on WhatsApp.</p>
        <a href={generalWhatsapp} target="_blank" rel="noopener" className="btn-line mt-5"><WhatsAppIcon className="size-5 text-[#128c4a]" />Ask on WhatsApp</a>
      </div>
      <div className="divide-y divide-line border-y border-line">
        {faqs.map((f, i) => (
          <details key={f.q} name="faq" open={i === 0} className="faq group">
            <summary className="flex list-none items-center justify-between gap-5 py-4 font-medium transition-colors duration-200 hover:text-link sm:py-5 sm:text-lg [&::-webkit-details-marker]:hidden">
              {f.q}
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-mist text-navy-950 transition duration-300 ease-soft group-open:rotate-180 group-open:bg-gold-bright"><Icon name="chevron" className="size-4" /></span>
            </summary>
            <p className="max-w-[65ch] pr-12 pb-5 text-steel">{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
