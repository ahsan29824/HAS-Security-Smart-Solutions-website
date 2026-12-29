import { generalWhatsapp, site } from "@/lib/site";
import { WhatsAppIcon } from "./icons";

/** Shown when the shop cannot be reached. The customer can still order by phone or WhatsApp. */
export function Trouble({ retry }: { retry: () => void }) {
  return (
    <div className="shell py-16 sm:py-24">
      <h1 className="text-3xl sm:text-4xl">This page could not load</h1>
      <p className="mt-3 max-w-[52ch] text-steel sm:text-lg">
        Try again in a moment. To order right now, call <a href={`tel:${site.phoneIntl}`} className="font-semibold whitespace-nowrap text-link underline underline-offset-4">{site.phone}</a> or send us a WhatsApp message.
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <button type="button" onClick={retry} className="btn-dark">Try again</button>
        <a href={generalWhatsapp} target="_blank" rel="noopener" className="btn-line"><WhatsAppIcon className="size-5 text-[#128c4a]" />Chat on WhatsApp</a>
      </div>
    </div>
  );
}
