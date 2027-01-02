import { Icon } from "@/components/icons";
import { InquiryForm } from "@/components/inquiry-form";
import { PageIntro, SocialLinks, Steps, TalkPanel } from "@/components/page-parts";
import { getCategories } from "@/lib/api";
import { pageMeta } from "@/lib/meta";
import { address, site } from "@/lib/site";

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
      <div className="shell-wide grid gap-5 pt-5 lg:grid-cols-[1.4fr_1fr] lg:gap-6">
        <div className="panel self-start p-5 sm:p-8"><h2 className="mb-5 text-2xl">Tell us what you need</h2><InquiryForm categories={categories.map((c) => c.name)} interest={typeof interest === "string" ? interest.slice(0, 180) : ""} /></div>
        <TalkPanel>
          <h2 className="text-xl">What happens next</h2>
          <Steps steps={next} className="mt-4" />
          <div className="mt-6 border-t border-line pt-6">
            <h2 className="text-xl">Our shop</h2>
            <a href={site.map} target="_blank" rel="noopener" className="mt-3 flex gap-3 hover:underline"><Icon name="pin" />{address}</a>
          </div>
          <SocialLinks className="mt-5" />
        </TalkPanel>
      </div>
    </>
  );
}
