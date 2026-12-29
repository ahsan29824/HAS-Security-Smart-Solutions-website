import { ChoiceField } from "@/components/form";
import { InquiryForm } from "@/components/inquiry-form";
import { PageIntro, Steps, TalkPanel } from "@/components/page-parts";
import { getCategories } from "@/lib/api";
import { pageMeta } from "@/lib/meta";

export const metadata = pageMeta({
  title: "Request a Quote for Security Systems in Karachi",
  description: "Get a written price for CCTV, fire alarm, access control, POS, automatic gates or networking in Karachi. Tell us what you need and we will call you.",
  path: "/request-a-quote",
});

const helpful = ["The kind of place: house, shop, office or factory.", "How many doors, rooms or floors it has.", "Any system you already have there.", "Product names or models, if you know them."];

export default async function QuotePage() {
  const categories = await getCategories();
  return (
    <>
      <PageIntro title="Request a quote" text="Choose everything you need in one go. We will call you, then send you a written price." trail={[{ name: "Request a quote", href: "/request-a-quote" }]} photo="kit" />
      <div className="shell-wide grid gap-5 pt-5 lg:grid-cols-[1.7fr_1fr] lg:gap-6">
        <div className="panel self-start p-5 sm:p-8">
          <h2 className="mb-5 text-2xl">Tell us what to price</h2>
          <InquiryForm subject="Quote request" messageLabel="Details" placeholder="For example: 8 cameras with 30 days of recording, and a face terminal for the office door" button="Send quote request" done="We will call you to confirm the details, then send your price.">
            <div className="sm:col-span-2"><ChoiceField label="I am" name="Customer type" options={["Home owner", "Shop or business", "Company or organization", "Dealer or installer"]} single /></div>
            <div className="sm:col-span-2"><ChoiceField label="I am looking for" name="Looking for" options={[...categories.map((c) => c.name), "Speakers and sound system", "Something else"]} /></div>
            <div className="sm:col-span-2"><ChoiceField label="What should the price include?" name="Price for" options={["Equipment only", "Equipment and installation"]} single chosen={["Equipment and installation"]} /></div>
          </InquiryForm>
        </div>
        <TalkPanel>
          <h2 className="text-xl">Helps us price it faster</h2>
          <Steps steps={helpful} className="mt-4" />
        </TalkPanel>
      </div>
    </>
  );
}
