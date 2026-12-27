import { Icon, WhatsAppIcon } from "@/components/icons";
import { InquiryForm } from "@/components/inquiry-form";
import { PageIntro } from "@/components/page-parts";
import { getCategories } from "@/lib/api";
import { pageMeta } from "@/lib/meta";
import { generalWhatsapp, site } from "@/lib/site";

export const metadata = pageMeta({
  title: "Contact Us for a Free Site Survey in Karachi",
  description: "Book a free site survey in Karachi for CCTV, fire alarm, access control, POS or automatic gates. Call or WhatsApp 0371-2456183.",
  path: "/contact",
});

const next = ["We call you to fix a time that suits you.", "We visit, look at the site and answer your questions.", "You get a written price. The visit costs nothing."];

export default async function ContactPage({ searchParams }: { searchParams: Promise<{ interest?: string | string[] }> }) {
  const { interest } = await searchParams;
  const categories = await getCategories();
  return (
    <>
      <PageIntro title="Book a free site survey" text="Tell us what you want to protect. We will call you to fix a time for the visit." trail={[{ name: "Contact us", href: "/contact" }]} photo="video" />
      <div className="shell grid gap-10 pt-10 lg:pt-14 lg:grid-cols-[1.4fr_1fr] lg:gap-16">
        <div><h2 className="mb-5 text-2xl">Tell us what you need</h2><InquiryForm categories={categories.map((c) => c.name)} interest={typeof interest === "string" ? interest.slice(0, 180) : ""} /></div>
        <aside className="self-start rounded-3xl bg-navy-900 p-7 text-white sm:p-9">
          <h2 className="text-2xl">Prefer to talk?</h2>
          <ul className="mt-5 space-y-4 text-lg">
            <li><a href={`tel:${site.phoneIntl}`} className="flex items-center gap-3 hover:text-gold-bright"><Icon name="phone" className="size-6 text-gold-bright" />{site.phone}</a></li>
            <li><a href={`mailto:${site.email}`} className="flex items-center gap-3 break-all hover:text-gold-bright"><Icon name="mail" className="size-6 text-gold-bright" />{site.email}</a></li>
            <li className="flex items-center gap-3"><Icon name="pin" className="size-6 text-gold-bright" />{site.location}</li>
          </ul>
          <a href={generalWhatsapp} target="_blank" rel="noopener" className="btn-gold mt-7 w-full"><WhatsAppIcon />Chat on WhatsApp</a>
          <h2 className="mt-9 border-t border-white/15 pt-7 text-xl">What happens next</h2>
          <ol className="mt-4 space-y-3 text-white/80">
            {next.map((step, i) => <li key={step} className="flex gap-3"><span className="grid size-7 shrink-0 place-items-center rounded-full bg-white/10 text-sm font-medium text-gold-bright">{i + 1}</span><span className="pt-0.5">{step}</span></li>)}
          </ol>
        </aside>
      </div>
    </>
  );
}
