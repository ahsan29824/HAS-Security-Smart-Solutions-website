import Link from "next/link";
import { getCategories, getProducts, pricesShown } from "@/lib/api";
import { categoryPhoto } from "@/lib/category-photo";
import { site } from "@/lib/site";
import { AccountLink } from "./account-link";
import { CartButton } from "./cart-ui";
import { Icon, Logo } from "./icons";
import { MainMenu, type MenuItem } from "./main-menu";
import { MobileMenu } from "./mobile-menu";
import { SearchBox } from "./search-box";
import { WishlistLink } from "./wishlist-ui";

export const navLinks = [
  { href: "/shop", label: "Shop" },
  { href: "/solutions", label: "Solutions" },
  { href: "/about", label: "About us" },
  { href: "/contact", label: "Contact us" },
];

/** Help before and after buying. Shown in the menu and the footer. */
export const helpLinks = [
  { href: "/request-a-quote", label: "Request a quote" },
  { href: "/support", label: "Support request" },
  { href: "/password-recovery", label: "Password recovery" },
  { href: "/guides", label: "Guides" },
  { href: "/faq", label: "Questions and answers" },
];

const brands = [{ slug: "hikvision", label: "Hikvision" }, { slug: "dahua", label: "Dahua" }];
const brandLinks = brands.map((b) => ({ href: `/shop?brand=${b.slug}`, label: b.label }));

/** Product lines we quote for but do not list in the online shop. Each opens the contact form with the product filled in. */
const quoteItem = (label: string, products: string[]): MenuItem => ({
  href: `/contact?interest=${encodeURIComponent(label)}`, label,
  panel: { tiles: [], links: products.map((p) => ({ href: `/contact?interest=${encodeURIComponent(p)}`, label: p })) },
});
const quoteItems = [
  quoteItem("Bosch", ["Bosch CCS 1000 D discussion system", "Bosch DICENTIS conference system", "Bosch public address system"]),
  quoteItem("Pro Audio", ["Ceiling speakers", "Column speakers", "Horn speakers", "Amplifiers and microphones"]),
  quoteItem("EZVIZ", ["EZVIZ Wi-Fi smart home cameras", "EZVIZ battery camera"]),
];

async function brandItem({ slug, label }: (typeof brands)[number]): Promise<MenuItem> {
  const { data, meta } = await getProducts(new URLSearchParams({ brand: slug, per_page: "8" }));
  const href = `/shop?brand=${slug}`;
  const tiles = data.filter((p) => p.images[0]).map((p) => ({ href: `/product/${p.slug}`, label: p.name, photo: p.images[0], note: p.sku ?? label }));
  if (tiles.length === 0) return { href, label };
  return {
    href, label,
    panel: {
      tiles,
      links: [{ href, label: meta.total === 1 ? `Open ${label} page` : `See all ${meta.total} products` }, { href: `/contact?interest=${encodeURIComponent(`${label} system`)}`, label: `Get a quote for a complete ${label} system` }],
    },
  };
}

export async function Header() {
  const [categories, prices, ...brandItems] = await Promise.all([getCategories(), pricesShown(), ...brands.map(brandItem)]);
  const items: MenuItem[] = [
    {
      href: "/shop", label: "Top Categories",
      panel: {
        tiles: categories.map((c) => ({ href: `/category/${c.slug}`, label: c.name, photo: categoryPhoto(c.icon), note: `${c.products_count} ${c.products_count === 1 ? "item" : "items"}` })),
        links: [{ href: "/shop", label: "Shop all products" }],
      },
    },
    ...brandItems,
    ...quoteItems,
    {
      ...navLinks[1],
      panel: {
        tiles: categories.map((c) => ({ href: `/solutions#${c.slug}`, label: c.name, photo: categoryPhoto(c.icon), note: "Supply and installation" })),
        links: [{ href: "/solutions", label: "See all solutions" }, { href: "/contact", label: "Book a free site survey" }],
      },
    },
    {
      href: "/contact", label: "Contact us",
      panel: {
        tiles: [],
        links: [
          navLinks[3], ...helpLinks, { href: "/brands", label: "Brands" }, { href: "/account", label: "Track my orders" }, navLinks[2],
        ],
      },
    },
  ];
  // On a computer the search row scrolls away and only the menu row stays, unless the search row has the keyboard focus.
  return (
    <header className="sticky top-0 z-40 bg-white lg:-top-[6.25rem] lg:has-[.top-row:focus-within]:top-0 shadow-sm shadow-coal-950/15">
      <div className="top-row shell-wide flex items-center gap-x-3 py-3 lg:h-[6.25rem] lg:gap-x-8 lg:py-0">
        <Link href="/" aria-label={`${site.name}, home`}><Logo /></Link>
        <div className="hidden flex-1 lg:block"><SearchBox /></div>
        <div className="ml-auto flex items-center gap-2 lg:ml-0 lg:gap-5 xl:gap-7">
          {prices ? <CartButton /> : (
            <a href={`tel:${site.phoneIntl}`} aria-label={`Call ${site.phone}`} className="group hidden items-center gap-3 lg:flex">
              <span className="round-icon"><Icon name="phone" /></span>
              <span className="hidden leading-snug xl:block"><span className="block">Call us</span><span className="block text-sm text-steel tabular-nums">{site.phone}</span></span>
            </a>
          )}
          <WishlistLink />
          <div className="hidden lg:block"><AccountLink /></div>
          <MobileMenu categories={categories} links={[navLinks[0], ...brandLinks, ...quoteItems.map(({ href, label }) => ({ href, label })), ...navLinks.slice(1), ...helpLinks, { href: "/account", label: "My account" }, { href: "/wishlist", label: "My wishlist" }]} />
        </div>
      </div>
      <nav aria-label="Main" className="relative hidden border-t border-line lg:block">
        <div className="shell-wide"><MainMenu items={items} /></div>
      </nav>
    </header>
  );
}
