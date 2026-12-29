import Link from "next/link";
import { ChoiceField, TextField } from "@/components/form";
import { Icon } from "@/components/icons";
import { InquiryForm } from "@/components/inquiry-form";
import { PageIntro, TalkPanel } from "@/components/page-parts";
import { pageMeta } from "@/lib/meta";

export const metadata = pageMeta({
  title: "Support for CCTV, Alarms, Gates and Networks",
  description: "Ask for help with a camera, alarm, door, gate, POS or network system in Karachi. Report a fault, a warranty question or a service visit.",
  path: "/support",
});

const shortcuts = [
  { icon: "access", title: "Forgot a camera password", text: "Steps to reset a Hikvision or Dahua recorder.", href: "/password-recovery" },
  { icon: "cash", title: "Need a price", text: "Ask for equipment, installation or both.", href: "/request-a-quote" },
  { icon: "user", title: "Follow an order", text: "Log in to see your orders and their status.", href: "/account" },
];

const checks = [
  "Check that the device has power and its light is on.",
  "Push the network and power cables in firmly at both ends.",
  "Switch the device off, wait 30 seconds, then switch it on again.",
  "If only the mobile app has stopped, check the internet at the site.",
];

export default function SupportPage() {
  return (
    <>
      <PageIntro title="Support request" text="Something not working, or time for a service? Tell us about it here and we will call you back." trail={[{ name: "Support", href: "/support" }]} photo="remote" />
      <div className="shell-wide grid gap-3 pt-5 sm:grid-cols-3 sm:gap-5 lg:gap-6">
        {shortcuts.map((s) => (
          <Link key={s.href} href={s.href} className="group panel flex items-center gap-4 p-4 transition-colors duration-200 hover:border-graphite sm:max-lg:flex-col sm:max-lg:items-start lg:p-5">
            <span className="round-icon"><Icon name={s.icon} /></span>
            <span><span className="block font-display font-medium">{s.title}</span><span className="block text-copy leading-snug text-steel">{s.text}</span></span>
          </Link>
        ))}
      </div>
      <div className="shell-wide grid gap-5 pt-5 lg:grid-cols-[1.7fr_1fr] lg:gap-6">
        <div className="panel self-start p-5 sm:p-8">
          <h2 className="mb-5 text-2xl">Tell us what is wrong</h2>
          <InquiryForm subject="Support request" messageLabel="What is happening?" placeholder="For example: camera 3 shows no picture since yesterday" button="Send support request" done="We will call you about it.">
            <div className="sm:col-span-2"><ChoiceField label="What do you need?" name="Request type" options={["Fault or repair", "Service visit", "Warranty question", "Return or exchange", "Help with an app or setting"]} single /></div>
            <TextField label="Product or system" name="Product" maxLength={150} placeholder="Hikvision 8 channel DVR" />
            <TextField label="Order number" name="Order number" maxLength={40} optional />
          </InquiryForm>
        </div>
        <TalkPanel title="Urgent? Call us">
          <h2 className="text-xl">Try these first</h2>
          <ul className="mt-4 space-y-3 text-steel">
            {checks.map((c) => <li key={c} className="flex gap-3"><Icon name="check" className="mt-0.5 size-5 text-[#0b6634]" />{c}</li>)}
          </ul>
        </TalkPanel>
      </div>
    </>
  );
}
