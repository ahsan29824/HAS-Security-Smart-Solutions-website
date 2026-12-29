import Image from "next/image";
import Link from "next/link";
import { Icon, WhatsAppIcon } from "@/components/icons";
import { PageIntro, Steps, TalkPanel } from "@/components/page-parts";
import { pageMeta } from "@/lib/meta";
import { site, whatsappLink } from "@/lib/site";

export const metadata = pageMeta({
  title: "Hikvision and Dahua Password Recovery",
  description: "Forgot the password of your Hikvision or Dahua DVR, NVR or camera? Follow these steps to reset it, or send us the reset file on WhatsApp.",
  path: "/password-recovery",
});

const tool = "https://www.hikvision.com/en/support/tools/hitools/";
const message = whatsappLink("Assalam o Alaikum, I forgot the password of my recorder and need help to reset it.\nBrand and model:\n");

const steps = [
  { title: "Get the SADP tool", text: "Download SADP from Hikvision's own website and install it on a computer. The computer and the recorder must be on the same router.", link: true },
  { title: "Save the reset file", text: "Open SADP and tick your recorder or camera in the list. Click Forgot Password, then Export, and save the XML file." },
  { title: "Send us the file", text: "Send the file on WhatsApp or by email with a photo of the device label and your purchase receipt. Keep the device switched on until you hear from us." },
  { title: "Set a new password", text: "Import the file, or type the key, that comes back. Then choose a new password and write it down somewhere safe." },
];

const quick = [
  "Connect a monitor and mouse to the recorder and click Forgot Password on the login screen.",
  "Choose the way that was set up on it: security questions, the saved GUID file, the Hik-Connect app or email.",
  "Follow the screen and enter a new password.",
];
const dahua = [
  "Connect a monitor and mouse to the recorder and click Forgot Password on the login screen.",
  "Scan the QR code on the screen as it tells you. A security code goes to the email or phone saved in the recorder.",
  "Type the code and set a new password. If no email or phone was saved, call us.",
];

export default function PasswordRecoveryPage() {
  return (
    <>
      <PageIntro title="Camera password recovery" text="Locked out of your DVR, NVR or camera? A reset does not normally delete your recordings. Start with the quick way, then use the reset file if that does not work." trail={[{ name: "Support", href: "/support" }, { name: "Password recovery", href: "/password-recovery" }]} photo="dome" />
      <div className="shell-wide grid gap-5 pt-5 md:grid-cols-2 lg:gap-6">
        <section className="panel p-5 sm:p-8"><h2 className="text-xl sm:text-2xl">Hikvision: the quick way</h2><Steps steps={quick} className="mt-5" /></section>
        <section className="panel p-5 sm:p-8"><h2 className="text-xl sm:text-2xl">Dahua: reset on the screen</h2><Steps steps={dahua} className="mt-5" /></section>
      </div>

      <section className="shell-wide pt-10 lg:pt-16">
        <h2 className="text-2xl sm:text-3xl">Hikvision: with a reset file</h2>
        <p className="mt-2 max-w-[70ch] text-steel">Use this when the quick way asks for something you never set up.</p>
        <ol className="mt-6 grid gap-3 sm:grid-cols-2 sm:gap-5 xl:grid-cols-4">
          {steps.map((s, i) => (
            <li key={s.title} className="panel flex flex-col p-5 sm:p-6">
              <span className="font-display text-4xl font-semibold text-graphite tabular-nums">{i + 1}</span>
              <h3 className="mt-3 text-lg">{s.title}</h3>
              <p className="mt-2 text-steel">{s.text}</p>
              {s.link && <a href={tool} target="_blank" rel="noopener" className="btn-line mt-4 self-start">Open Hikvision tools</a>}
            </li>
          ))}
        </ol>
      </section>

      <div className="shell-wide grid gap-5 pt-5 lg:grid-cols-[1.7fr_1fr] lg:gap-6 lg:pt-6">
        <section className="flex flex-col justify-center gap-6 rounded-xl bg-coal-900 p-6 text-white sm:flex-row sm:items-center sm:p-10">
          <Image src="/cutouts/kit.webp" alt="" width={300} height={152} className="w-52 shrink-0 object-contain sm:max-md:w-40 lg:w-64" />
          <div>
            <h2 className="text-xl sm:text-2xl">We help the owner of the system only</h2>
            <p className="mt-2 max-w-[56ch] text-white/75">That is why we ask for the receipt or another proof that the device is yours. If the device loses power before you import the key, export a new file and send it again.</p>
            <div className="mt-5 flex flex-wrap gap-3">
              <a href={message} target="_blank" rel="noopener" className="btn bg-white text-coal-900 hover:bg-silver"><WhatsAppIcon />Send on WhatsApp</a>
              <a href={`mailto:${site.email}?subject=${encodeURIComponent("Password recovery")}`} className="btn border border-white/40 hover:border-white"><Icon name="mail" />Send by email</a>
            </div>
          </div>
        </section>
        <TalkPanel title="Still stuck?"><p className="text-steel">For any other fault, send a <Link href="/support" className="text-link underline">support request</Link>.</p></TalkPanel>
      </div>
    </>
  );
}
