import Image from "next/image";
import Link from "next/link";
import { getCategories } from "@/lib/api";
import { generalWhatsapp, noBackend, site } from "@/lib/site";
import { navLinks } from "./header";
import { Icon, Logo, WhatsAppIcon } from "./icons";
import { Reveal } from "./reveal";
import { SurveyBanner } from "./survey-banner";

const contacts = [
  { icon: "phone", label: "Call us", text: site.phone, href: `tel:${site.phoneIntl}` },
  { icon: "mail", label: "Email", text: site.email, href: `mailto:${site.email}` },
  { icon: "pin", label: "Where we work", text: site.location },
];

export async function Footer() {
  const categories = await getCategories();
  return (
    <footer className="mt-14 sm:mt-20">
      <SurveyBanner>
      <Reveal className="shell peer relative z-10">
        <div className="group relative grid items-center rounded-3xl bg-gold-bright gap-y-7 overflow-hidden px-6 py-8 text-navy-950 sm:px-10 md:gap-x-6 md:grid-cols-[1fr_16rem] md:py-10 lg:grid-cols-[1fr_18rem] lg:px-14 lg:py-12">
          <div>
            <h2 className="text-3xl sm:text-4xl">{site.taglineUrdu}</h2>
            <p className="mt-3 max-w-[48ch] sm:text-lg">Tell us about your home, shop or factory. We visit, measure and give you a price, and the visit is free.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/contact" className="btn-navy px-6 py-4">Book a free site survey</Link>
              <a href={generalWhatsapp} target="_blank" rel="noopener" className="btn bg-white px-6 py-4 text-navy-950 hover:bg-mist"><WhatsAppIcon className="size-5 text-[#128c4a]" />Chat on WhatsApp</a>
            </div>
          </div>
          <CameraPhone />
        </div>
      </Reveal>
      </SurveyBanner>

      <div className="bg-navy-900 pt-14 text-white/75 peer-[.shell]:-mt-28 peer-[.shell]:pt-40 sm:peer-[.shell]:pt-44">
        <div className="shell grid gap-x-10 gap-y-11 pb-14 sm:grid-cols-2 lg:grid-cols-[1.15fr_1.35fr_0.65fr_1.25fr]">
          <div>
            <Logo light />
            <p className="mt-5 max-w-xs">{site.tagline}. We supply, install and maintain security systems across Karachi.</p>
          </div>
          <FooterList title="Categories" links={categories.map((c) => ({ href: `/category/${c.slug}`, label: c.name }))} />
          <FooterList title="Pages" links={noBackend ? navLinks : [...navLinks, { href: "/account", label: "My account" }]} />
          <div>
            <FooterTitle>Contact</FooterTitle>
            <address className="mt-5 space-y-4 not-italic">
              {contacts.map((c) => {
                const content = (
                  <>
                    <span className="grid size-11 shrink-0 place-items-center rounded-full bg-white/10 text-gold-bright transition-colors duration-200 group-hover:bg-gold-bright group-hover:text-navy-950"><Icon name={c.icon} /></span>
                    <span className="min-w-0 leading-snug"><span className="block text-sm">{c.label}</span><span className="block font-medium text-white">{c.text.split("@").map((part, i) => i ? <span key={part}>@<wbr />{part}</span> : part)}</span></span>
                  </>
                );
                return c.href
                  ? <a key={c.label} href={c.href} className="group flex items-center gap-3.5">{content}</a>
                  : <div key={c.label} className="flex items-center gap-3.5">{content}</div>;
              })}
            </address>
          </div>
        </div>
        <div className="border-t border-white/12">
          <div className="shell flex flex-wrap justify-between gap-x-8 gap-y-1 py-5 pr-24 text-copy">
            <p>© {new Date().getFullYear()} {site.name}</p>
            <p>Cash on delivery and bank transfer accepted</p>
          </div>
        </div>
      </div>
    </footer>
  );
}

const views = [
  { name: "Main gate", photo: "gate", focus: "object-[60%_75%]" },
  { name: "Shop counter", photo: "pos", focus: "object-center" },
];

/** Shows what the customer gets: their own cameras, live on a phone. */
const CameraPhone = () => (
  <div aria-hidden="true" className="relative -mb-8 h-64 md:-my-10 md:h-auto md:self-stretch lg:-my-12">
    <div className="absolute top-3 right-1/2 w-52 translate-x-1/2 rounded-t-[2rem] bg-navy-950 px-2 pt-2.5 text-white shadow-2xl shadow-navy-950/40 transition-transform duration-700 ease-soft group-hover:-translate-y-1.5 md:top-8 md:right-2 md:translate-x-0">
      <span className="mx-auto block h-1.5 w-14 rounded-full bg-white/20" />
      <p className="flex items-center justify-between px-2 py-2.5 text-sm font-medium">My cameras<span className="flex items-center gap-1.5 text-xs"><span className="live-dot size-2 rounded-full bg-[#ff4d4d]" />Live</span></p>
      <div className="space-y-2 pb-10">
        {views.map((v) => (
          <div key={v.photo} className="relative h-28 overflow-hidden rounded-xl">
            <Image src={`/banners/${v.photo}.webp`} alt="" fill sizes="200px" className={`object-cover ${v.focus}`} />
            <span className="absolute top-1.5 left-1.5 rounded-md bg-navy-950/75 px-2 py-0.5 text-xs">{v.name}</span>
          </div>
        ))}
      </div>
    </div>
    <p className="absolute bottom-8 left-0 flex items-center gap-2 rounded-xl bg-white py-2 pr-3.5 pl-2.5 text-sm font-medium shadow-lg shadow-navy-950/25 max-sm:left-1"><span className="text-[#8c6a08]"><Icon name="cctv" /></span>Someone at the gate</p>
  </div>
);

const FooterTitle = ({ children }: { children: string }) => (
  <h2 className="text-lg text-white after:mt-2.5 after:block after:h-[3px] after:w-8 after:rounded-full after:bg-gold-bright">{children}</h2>
);

function FooterList({ title, links }: { title: string; links: { href: string; label: string }[] }) {
  return (
    <div>
      <FooterTitle>{title}</FooterTitle>
      <ul className="mt-4 leading-snug">
        {links.map((l) => <li key={l.href}><Link href={l.href} className="inline-block py-1.5 transition duration-200 ease-soft hover:translate-x-1 hover:text-gold-bright">{l.label}</Link></li>)}
      </ul>
    </div>
  );
}
