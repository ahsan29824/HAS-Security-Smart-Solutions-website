import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AddToCart } from "@/components/add-to-cart";
import { Gallery } from "@/components/gallery";
import { Icon } from "@/components/icons";
import { Inquire } from "@/components/inquire";
import { Breadcrumbs, JsonLd } from "@/components/page-parts";
import { Price, ProductGrid } from "@/components/product-card";
import { getProduct, getRelated } from "@/lib/api";
import { describe, pageMeta } from "@/lib/meta";
import { rupees, site } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

const payments = [
  { icon: "cash", label: "Cash on delivery", text: "Pay when it arrives" },
  { icon: "bank", label: "Bank transfer", text: "We send the details" },
];

// Each product page is built on its first visit, then served from cache.
export const generateStaticParams = () => [];

const load = async (params: Props["params"]) => (await getProduct((await params).slug)) ?? notFound();

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await load(params);
  const price = p.price === null ? `Get a quote for ${p.name} in Karachi.` : `${p.name} for ${rupees(p.price).replace(". ", ".\u00a0")} in Karachi.`;
  return pageMeta({
    title: p.meta_title || `${p.name}${p.price === null ? "" : " Price"} in Karachi`,
    description: p.meta_description || describe(p.short_description, price, "Cash on delivery.", "Installation by our own team."),
    path: `/product/${p.slug}`,
    images: p.images.slice(0, 1),
  });
}

export default async function ProductPage({ params }: Props) {
  const p = await load(params);
  const related = await getRelated(p.slug);
  const specs = Object.entries(p.specifications);
  const inStock = p.stock_status === "in_stock";
  const url = `${site.url}/product/${p.slug}`;

  return (
    <div className="shell py-6 sm:py-8">
      {/* Google reports a product without a price as an error, so "price on request" products leave this out. */}
      {p.price !== null && <JsonLd
        data={{
          "@type": "Product",
          "@id": `${url}#product`,
          name: p.name,
          image: p.images.map((src) => new URL(src, site.url).href),
          description: p.short_description ?? p.name,
          sku: p.sku ?? undefined,
          category: p.category.name,
          brand: p.brand ? { "@type": "Brand", name: p.brand.name } : undefined,
          offers: {
            "@type": "Offer",
            url,
            price: p.price,
            priceCurrency: "PKR",
            itemCondition: "https://schema.org/NewCondition",
            availability: `https://schema.org/${p.stock_status === "in_stock" ? "InStock" : "OutOfStock"}`,
            seller: { "@id": `${site.url}/#business` },
          },
        }}
      />}
      <Breadcrumbs trail={[{ name: "Shop", href: "/shop" }, { name: p.category.name, href: `/category/${p.category.slug}` }, { name: p.name, href: `/product/${p.slug}` }]} />

      <div className="mt-6 grid gap-8 lg:grid-cols-2 lg:gap-14">
        <Gallery images={p.images} name={p.name} />
        <div>
          <h1 className="text-2xl sm:text-3xl">{p.name}</h1>
          <p className="mt-2 text-steel">
            {p.brand && <>Brand: <Link href={`/shop?brand=${p.brand.slug}`} className="text-link underline">{p.brand.name}</Link></>}
            {p.sku && <span className={p.brand ? "ml-5" : ""}>Model: {p.sku}</span>}
          </p>
          <p className="mt-5 text-lg">{p.short_description}</p>
          <div className="mt-6 max-w-lg rounded-2xl border border-line shadow-lg shadow-navy-950/5">
            <div className="p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                {p.price === null ? <p className="text-xl font-semibold">Interested in this product?</p> : <Price price={p.price} className="text-3xl sm:text-[2.1rem]" />}
                <p className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-copy font-medium ${inStock ? "bg-[#e4f5ea] text-[#0b6634]" : "bg-danger/10 text-danger"}`}>
                  <Icon name={inStock ? "check" : "close"} className="size-4" />{inStock ? "In stock" : "Out of stock"}
                </p>
              </div>
              {p.price === null && <p className="mt-2 text-steel">Ask us on WhatsApp, by email, or leave your number and we call you.</p>}
              <div className="mt-5 grid gap-3">
                {p.price !== null && <AddToCart product={p} withQuantity />}
                <Inquire product={p} className={p.price === null ? "btn-gold" : "btn-navy"} />
              </div>
            </div>
            <div className="rounded-b-2xl border-t border-line bg-mist p-5 sm:px-6">
              <h2 className="text-base">Pay the way you like</h2>
              <ul className="mt-3 grid gap-4 min-[26rem]:grid-cols-2">
                {payments.map((m) => (
                  <li key={m.label} className="flex items-center gap-3">
                    <span className="grid size-11 shrink-0 place-items-center rounded-full bg-gold-bright/30 text-navy-950"><Icon name={m.icon} /></span>
                    <span className="leading-snug font-medium">{m.label}<span className="block text-sm font-normal text-steel">{m.text}</span></span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <ul className="mt-6 space-y-2">
            {["Installation by our own team in Karachi", "Delivery and fitting charges confirmed by phone before dispatch"].map((t) => (
              <li key={t} className="flex gap-2.5"><Icon name="check" className="mt-1 text-link" />{t}</li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-14 grid gap-10 lg:grid-cols-2 lg:gap-14">
        {p.description && (
          <section>
            <h2 className="mb-3 text-2xl">About this product</h2>
            <div className="rich max-w-[68ch]" dangerouslySetInnerHTML={{ __html: p.description }} />
          </section>
        )}
        {specs.length > 0 && (
          <section>
            <h2 className="mb-3 text-2xl">Specifications</h2>
            <table className="w-full text-left">
              <tbody>
                {specs.map(([key, value]) => (
                  <tr key={key} className="border-b border-line align-top">
                    <th scope="row" className="w-2/5 py-3 pr-4 font-medium text-steel">{key}</th>
                    <td className="py-3">{value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}
      </div>

      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="mb-6 text-2xl sm:text-3xl">Related products</h2>
          <ProductGrid products={related} />
        </section>
      )}
    </div>
  );
}
