import type { MetadataRoute } from "next";
import { getFilters, getSitemapEntries } from "@/lib/api";
import { hasBrandPage } from "@/lib/brand-page";
import { guides } from "@/lib/guides";
import { site } from "@/lib/site";

const pages = ["", "/shop", "/solutions", "/brands", "/guides", ...guides.map((g) => `/guides/${g.slug}`), "/about", "/contact", "/request-a-quote", "/support", "/password-recovery", "/faq", "/privacy", "/terms", "/data-deletion"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [{ categories, products }, { brands }] = await Promise.all([getSitemapEntries(), getFilters()]);
  return [
    ...pages.map((path) => ({ url: `${site.url}${path}` })),
    ...categories.map((c) => ({ url: `${site.url}/category/${c.slug}`, lastModified: c.updated_at })),
    ...brands.filter(hasBrandPage).map((b) => ({ url: `${site.url}/shop?brand=${b.slug}` })),
    ...products.map((p) => ({ url: `${site.url}/product/${p.slug}`, lastModified: p.updated_at })),
  ];
}
