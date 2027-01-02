import Link from "next/link";
import { address, generalWhatsapp, site } from "@/lib/site";
import { helpLinks, navLinks } from "./header";
import { Icon, WhatsAppIcon } from "./icons";
import { SocialLinks } from "./page-parts";

export function Footer() {
  return (
    <footer className="mt-10 text-sm leading-normal lg:mt-12">
      <div className="shell grid gap-x-8 gap-y-7 pb-7 grid-cols-2 lg:grid-cols-[0.8fr_1fr_1fr_1.35fr] xl:grid-cols-[0.7fr_0.9fr_0.9fr_1.2fr_1.6fr]">
        <FooterList title="Shop Now" links={[{ href: "/", label: "Home" }, navLinks[0], { href: "/brands", label: "Brands" }, { href: "/shop?brand=hikvision", label: "Hikvision" }, { href: "/shop?brand=dahua", label: "Dahua" }, { href: "/shop?brand=imou", label: "Imou" }, { href: "/shop?brand=tiandy", label: "Tiandy" }, { href: "/account", label: "My account" }]} />
        <FooterList title="Help" links={helpLinks} />
        <FooterList title="Company" wide links={[...navLinks.slice(1), { href: "/privacy", label: "Cookie and privacy policy" }, { href: "/terms", label: "Terms of service" }, { href: "/data-deletion", label: "Data deletion" }]} />
        <div className="max-sm:col-span-2">
          <FooterTitle>Connect with us</FooterTitle>
          <address className="mt-2 not-italic">
            <a href={`tel:${site.phoneIntl}`} className={`${row} items-center`}><Icon name="phone" className="size-4" />{site.phone}</a>
            <a href={generalWhatsapp} target="_blank" rel="noopener" className={`${row} items-center`}><WhatsAppIcon className="size-4" />WhatsApp</a>
            <a href={`mailto:${site.email}`} className={`${row} items-center whitespace-nowrap`}><Icon name="mail" className="size-4" />{site.email}</a>
            <a href={site.map} target="_blank" rel="noopener" className={`${row} items-start`}><Icon name="pin" className="mt-0.5 size-4" />{address}</a>
          </address>
          <SocialLinks className="mt-2.5" />
        </div>
        <div className="col-span-2 lg:col-span-4 xl:col-span-1">
          <FooterTitle>{`${site.name} - About us`}</FooterTitle>
          <p className="mt-2.5 text-steel">{site.taglineUrdu}. We supply, install and maintain CCTV, fire alarm, access control, POS, automatic gate and network systems for homes and businesses across Karachi.</p>
        </div>
      </div>
      <div className="bg-coal-900">
        <div className="shell flex flex-wrap justify-between gap-x-8 gap-y-1 py-4 text-white/75 max-xl:pr-24 xl:pr-56">
          <p>© {new Date().getFullYear()} {site.name}</p>
          <p>Cash on delivery and bank transfer accepted</p>
        </div>
      </div>
    </footer>
  );
}

const row = "flex gap-2 py-1 lg:py-[0.1rem] text-steel [a&]:hover:text-ink [a&]:hover:underline";

const FooterTitle = ({ children }: { children: string }) => <h2 className="text-lg lg:text-[1.09rem]">{children}</h2>;

/** `wide` lists fill the whole row on phones, in two columns. */
function FooterList({ title, links, wide = false }: { title: string; wide?: boolean; links: { href: string; label: string }[] }) {
  return (
    <div className={wide ? "max-sm:col-span-2" : undefined}>
      <FooterTitle>{title}</FooterTitle>
      <ul className={`mt-2 ${wide ? "max-sm:columns-2 max-sm:gap-x-8" : ""}`}>
        {links.map((l) => <li key={l.href}><Link href={l.href} className="inline-block py-1 lg:py-[0.1rem] text-steel hover:text-ink hover:underline">{l.label}</Link></li>)}
      </ul>
    </div>
  );
}
