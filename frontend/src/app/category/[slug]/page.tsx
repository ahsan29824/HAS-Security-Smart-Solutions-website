import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FaqSection } from "@/components/faq";
import { PageIntro } from "@/components/page-parts";
import { cleanQuery, ShopView, type ShopSearch } from "@/components/shop-view";
import { getCategories } from "@/lib/api";
import { photoName } from "@/lib/category-photo";
import { categoryFaqs } from "@/lib/faqs";
import { describe, pageMeta } from "@/lib/meta";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<ShopSearch> };

const find = async (slug: string) => (await getCategories()).find((c) => c.slug === slug) ?? notFound();

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const category = await find((await params).slug);
  const query = cleanQuery(await searchParams);
  const page = query.get("page");
  const onlyPage = query.size === (page ? 1 : 0);
  const canonical = `/category/${category.slug}${page && onlyPage ? `?page=${page}` : ""}`;
  return {
    ...pageMeta({
      title: `${category.name} in Karachi${page && onlyPage ? `, page ${page}` : ""}`,
      description: describe(category.short_description, category.description, "Delivery, fitting by our own team and a free site survey."),
      path: canonical,
    }),
    robots: onlyPage ? undefined : { index: false, follow: true },
  };
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const category = await find((await params).slug);
  const query = cleanQuery(await searchParams);
  const faqs = categoryFaqs[category.icon];
  return (
    <>
      <PageIntro title={category.name} text={category.description} trail={[{ name: "Shop", href: "/shop" }, { name: category.name, href: `/category/${category.slug}` }]} photo={photoName(category.icon)} />
      <ShopView category={category} query={query} basePath={`/category/${category.slug}`} />
      {faqs && query.size === 0 && <FaqSection title="Before you buy" faqs={faqs} className="pt-8 lg:pt-14" />}
    </>
  );
}
