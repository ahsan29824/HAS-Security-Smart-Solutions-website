import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { generalWhatsapp, site } from "@/lib/site";
import { Icon, WhatsAppIcon } from "./icons";

export function JsonLd({ data }: { data: object }) {
  // "<" is escaped so product text can never close the script tag.
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", ...data }).replace(/</g, "\\u003c") }} />;
}

export type Crumb = { name: string; href: string };

export function Breadcrumbs({ trail }: { trail: Crumb[] }) {
  const all = [{ name: "Home", href: "/" }, ...trail];
  const long = all.length > 3;
  return (
    <nav aria-label="Breadcrumb" className="text-copy text-steel">
      <JsonLd data={{ "@type": "BreadcrumbList", itemListElement: all.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: `${site.url}${c.href === "/" ? "" : c.href}` })) }} />
      {/* A long trail stays on one line on phones: the page title right below already names the last step. */}
      <ol className={`flex gap-x-2 ${long ? "sm:flex-wrap" : "flex-wrap"}`}>
        {all.map((c, i) => (
          <li key={c.href} className={long ? `flex gap-x-2 whitespace-nowrap ${i < 2 ? "" : "min-w-0"} ${i === all.length - 1 ? "max-sm:hidden" : ""}` : "flex gap-x-2"}>
            {i > 0 && <span aria-hidden="true">›</span>}
            {i === all.length - 1 ? <span aria-current="page" className={long ? "truncate" : undefined}>{c.name}</span> : <Link href={c.href} className={`text-link hover:underline ${long ? "truncate" : ""}`}>{c.name}</Link>}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function PageIntro({ title, text, trail, photo }: { title: string; text?: string | null; trail: Crumb[]; photo?: string }) {
  return (
    <div className="shell-wide pt-4 lg:pt-5">
      <div className="panel flex items-center justify-between gap-10 overflow-hidden px-5 sm:px-8">
        <div className="py-6 sm:py-9">
          <Breadcrumbs trail={trail} />
          <h1 className="mt-3 text-3xl sm:text-4xl">{title}</h1>
          {text && <p className="mt-3 max-w-[62ch] text-steel">{text}</p>}
        </div>
        {photo && (
          <div className="relative mr-6 hidden shrink-0 self-stretch md:block md:w-52 lg:mr-16 lg:w-64">
            <span className="absolute top-1/2 left-1/2 size-64 -translate-1/2 rounded-full bg-[#e8eaea] lg:size-72" />
            <Image src={`/cutouts/${photo}.webp`} alt="" fill priority sizes="260px" className="object-contain py-5" />
          </div>
        )}
      </div>
    </div>
  );
}

/** Phone, WhatsApp and email, for people who would rather talk than fill in a form. */
export function TalkPanel({ title = "Prefer to talk?", children }: { title?: string; children?: ReactNode }) {
  return (
    <aside className="panel self-start p-6 sm:p-8">
      <h2 className="text-xl sm:text-2xl">{title}</h2>
      <ul className="mt-3 space-y-1.5">
        <li><a href={`tel:${site.phoneIntl}`} className="flex items-center gap-3 py-1 hover:underline"><Icon name="phone" />{site.phone}</a></li>
        <li><a href={`mailto:${site.email}`} className="flex items-center gap-3 py-1 break-all hover:underline"><Icon name="mail" />{site.email}</a></li>
      </ul>
      <a href={generalWhatsapp} target="_blank" rel="noopener" className="btn-dark mt-6 w-full"><WhatsAppIcon />Chat on WhatsApp</a>
      {children && <div className="mt-7 border-t border-line pt-6">{children}</div>}
    </aside>
  );
}

/** The shop's own pages on social media. */
export function SocialLinks({ className = "" }: { className?: string }) {
  return (
    <ul className={`flex flex-wrap gap-2 ${className}`}>
      {site.social.map((s) => (
        <li key={s.name}>
          <a href={s.href} target="_blank" rel="noopener" className="flex min-h-10 items-center gap-2 rounded-full border border-line bg-white px-4 text-sm lg:gap-1.5 lg:px-2.5 transition-colors duration-200 hover:border-ink"><Icon name={s.icon} className="size-4.5" />{s.name}</a>
        </li>
      ))}
    </ul>
  );
}

export function Steps({ steps, className = "" }: { steps: string[]; className?: string }) {
  return (
    <ol className={`space-y-3 text-steel ${className}`}>
      {steps.map((step, i) => <li key={step} className="flex gap-3"><span className="grid size-7 shrink-0 place-items-center rounded-full bg-silver text-sm font-medium text-ink">{i + 1}</span><span className="pt-0.5">{step}</span></li>)}
    </ol>
  );
}

export type Section = { id: string; title: string; body: ReactNode };

/** The list of sections that stays beside a long page on a computer. */
export function Contents({ sections, children }: { sections: { id: string; title: string }[]; children?: ReactNode }) {
  return (
    <nav aria-label="On this page" className="panel self-start p-5 lg:sticky lg:top-24">
      <h2 className="text-lg">On this page</h2>
      <ul className="mt-2 max-lg:columns-2 max-lg:gap-x-6">
        {sections.map((s) => <li key={s.id} className="break-inside-avoid"><a href={`#${s.id}`} className="block py-1.5 text-copy leading-snug text-steel hover:text-ink hover:underline">{s.title}</a></li>)}
      </ul>
      {children}
    </nav>
  );
}

/** Policies and terms: a contents list beside plain, numbered sections. */
export function LegalPage({ title, text, href, updated, sections }: { title: string; text: string; href: string; updated: string; sections: Section[] }) {
  return (
    <>
      <PageIntro title={title} text={text} trail={[{ name: title, href }]} />
      <div className="shell-wide grid gap-5 pt-5 lg:grid-cols-[18rem_1fr] lg:gap-6">
        <Contents sections={sections} />
        <div className="panel p-5 sm:p-8 lg:p-10">
          <p className="text-copy text-steel">Last updated {updated}</p>
          {sections.map((s, i) => (
            <section key={s.id} id={s.id} className="mt-7 max-w-[72ch]">
              <h2 className="text-xl sm:text-2xl">{i + 1}. {s.title}</h2>
              <div className="rich plain mt-3 text-steel">{s.body}</div>
            </section>
          ))}
        </div>
      </div>
    </>
  );
}
