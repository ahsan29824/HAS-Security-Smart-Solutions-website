import type { MetadataRoute } from "next";
import { getFilters, getSitemapEntries } from "@/lib/api";
import { hasBrandPage } from "@/lib/brand-page";
import { site } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [{ categories, products }, { brands }] = await Promise.all([getSitemapEntries(), getFilters()]);
  return [
    ...["", "/shop", "/solutions", "/about", "/contact"].map((path) => ({ url: `${site.url}${path}` })),
    ...categories.map((c) => ({ url: `${site.url}/category/${c.slug}`, lastModified: c.updated_at })),
    ...brands.filter(hasBrandPage).map((b) => ({ url: `${site.url}/shop?brand=${b.slug}` })),
    ...products.map((p) => ({ url: `${site.url}/product/${p.slug}`, lastModified: p.updated_at })),
  ];
}
