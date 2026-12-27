import Link from "next/link";
import { getCategories, getProducts, pricesShown } from "@/lib/api";
import { categoryPhoto } from "@/lib/category-photo";
import { noBackend, site } from "@/lib/site";
import { AccountLink } from "./account-link";
import { CartButton } from "./cart-ui";
import { Icon, Logo } from "./icons";
import { MainMenu, type MenuItem } from "./main-menu";
import { MobileMenu } from "./mobile-menu";
import { SearchBox } from "./search-box";

export const navLinks = [
  { href: "/shop", label: "Shop" },
  { href: "/solutions", label: "Solutions" },
  { href: "/about", label: "About us" },
  { href: "/contact", label: "Contact us" },
];

const brands = [{ slug: "hikvision", label: "Hikvision" }, { slug: "dahua", label: "Dahua" }];
const brandLinks = brands.map((b) => ({ href: `/shop?brand=${b.slug}`, label: b.label }));

async function brandItem({ slug, label }: (typeof brands)[number]): Promise<MenuItem> {
  const { data, meta } = await getProducts(new URLSearchParams({ brand: slug, per_page: "4" }));
  const href = `/shop?brand=${slug}`;
  const tiles = data.filter((p) => p.images[0]).map((p) => ({ href: `/product/${p.slug}`, label: p.name, photo: p.images[0] }));
  if (tiles.length === 0) return { href, label };
  return {
    href, label,
    panel: {
      tiles,
      title: `Need a complete ${label} system?`,
      text: "Tell us how many cameras you want. We visit for free and give you one price for everything.",
      links: [{ href: `/contact?interest=${encodeURIComponent(`${label} system`)}`, label: "Get free quote" }, { href, label: meta.total === 1 ? `Open ${label} page` : `See all ${meta.total} products` }],
    },
  };
}

export async function Header() {
  const [categories, prices, ...brandItems] = await Promise.all([getCategories(), pricesShown(), ...brands.map(brandItem)]);
  const items: MenuItem[] = [navLinks[0], ...brandItems, ...navLinks.slice(1).map((l) => l.href !== "/solutions" ? l : {
    ...l,
    panel: {
      tiles: categories.map((c) => ({ href: `/solutions#${c.slug}`, label: c.name, photo: categoryPhoto(c.icon) })),
      title: "We install it for you",
      text: "Free survey, neat wiring, testing and a clear handover by our own team.",
      links: [{ href: "/contact", label: "Book a free survey" }, { href: "/solutions", label: "See all solutions" }],
    },
  })];
  return (
    <header className="sticky top-0 z-40 bg-white shadow-sm shadow-navy-950/10">
      <div className="shell flex flex-wrap items-center gap-x-2 gap-y-3 py-3 sm:gap-x-4 lg:flex-nowrap lg:gap-x-9 lg:py-3.5">
        <Link href="/" aria-label={`${site.name}, home`}><Logo /></Link>
        <div className="order-last w-full lg:order-none lg:w-auto lg:flex-1"><SearchBox /></div>
        <div className="ml-auto flex items-center gap-1.5 sm:gap-2 lg:ml-0 lg:gap-5">
          {prices && <CartButton />}
          <a href={`tel:${site.phoneIntl}`} aria-label={`Call ${site.phone}`} className="group hidden items-center gap-3 lg:flex">
            <span className="round-icon"><Icon name="phone" /></span>
            <span className="text-sm leading-snug"><span className="block text-steel">Call us</span><span className="block font-semibold tabular-nums">{site.phone}</span></span>
          </a>
          {!noBackend && <AccountLink />}
          <MobileMenu categories={categories} links={[navLinks[0], ...brandLinks, ...navLinks.slice(1)]} />
        </div>
      </div>
      <nav aria-label="Main" className="relative hidden bg-navy-900 text-copy lg:block">
        <div className="shell flex items-stretch">
          <MainMenu categories={categories} items={items} />
          <Link href="/contact" className="ml-auto hidden items-center gap-2 font-medium text-gold-bright underline-offset-4 hover:underline min-[1100px]:flex"><Icon name="pin" />Free site survey</Link>
        </div>
      </nav>
    </header>
  );
}
