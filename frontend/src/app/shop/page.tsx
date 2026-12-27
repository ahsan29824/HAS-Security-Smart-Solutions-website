import type { Metadata } from "next";
import { PageIntro } from "@/components/page-parts";
import { cleanQuery, ShopView, type ShopSearch } from "@/components/shop-view";
import { getFilters } from "@/lib/api";
import { hasBrandPage } from "@/lib/brand-page";
import { pageMeta } from "@/lib/meta";

type Props = { searchParams: Promise<ShopSearch> };

/** The brand, when the page shows one brand and no other filter. */
async function onlyBrand(query: URLSearchParams) {
  const slug = query.get("brand");
  if (!slug || query.size > (query.has("page") ? 2 : 1)) return undefined;
  return (await getFilters()).brands.find((b) => b.slug === slug);
}

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const query = cleanQuery(await searchParams);
  const page = query.get("page");
  const brand = await onlyBrand(query);
  const suffix = page ? `, page ${page}` : "";
  if (brand) {
    return {
      ...pageMeta({
        title: `${brand.name} Cameras and Security Products in Karachi${suffix}`,
        description: `Buy ${brand.name} cameras, recorders and security products in Karachi. Ask for a quote, pay by cash on delivery, and get installation by our own team.`,
        path: `/shop?brand=${brand.slug}${page ? `&page=${page}` : ""}`,
      }),
      robots: hasBrandPage(brand) ? undefined : { index: false, follow: true },
    };
  }
  const onlyPage = query.size === (page ? 1 : 0);
  return {
    ...pageMeta({
      title: `Shop Security Products Online in Karachi${onlyPage ? suffix : ""}`,
      description: "Buy CCTV cameras, DVR and NVR, fire alarms, smart locks, door phones, POS machines, gate motors and network equipment in Karachi. Cash on delivery available.",
      path: page && onlyPage ? `/shop?page=${page}` : "/shop",
    }),
    robots: onlyPage ? undefined : { index: false, follow: true },
  };
}

export default async function ShopPage({ searchParams }: Props) {
  const query = cleanQuery(await searchParams);
  const search = query.get("search");
  const brand = await onlyBrand(query);
  const trail = [{ name: "Shop", href: "/shop" }, ...(brand ? [{ name: brand.name, href: `/shop?brand=${brand.slug}` }] : [])];
  return (
    <>
      <PageIntro
        title={search ? `Search results for “${search}”` : brand ? `${brand.name} products` : "Shop all products"}
        text={search ? undefined : "Tap Inquire now on any product to ask us on WhatsApp or by email. Pay by cash on delivery or bank transfer."}
        trail={trail} photo="kit"
      />
      <ShopView query={query} basePath="/shop" />
    </>
  );
}
