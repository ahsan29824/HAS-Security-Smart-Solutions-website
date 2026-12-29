import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AddToCart } from "@/components/add-to-cart";
import { BuyBox } from "@/components/buy-box";
import { Gallery } from "@/components/gallery";
import { Icon, WhatsAppIcon } from "@/components/icons";
import { Inquire } from "@/components/inquire";
import { Breadcrumbs, JsonLd } from "@/components/page-parts";
import { Price, ProductGrid } from "@/components/product-card";
import { WishlistButton } from "@/components/wishlist-ui";
import { getProduct, getRelated } from "@/lib/api";
import { describe, pageMeta } from "@/lib/meta";
import { productWhatsapp, rupees, site } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

const promises = [
  { icon: "shield", label: "Fitted by our team", text: "In Karachi" },
  { icon: "phone", label: "Charges confirmed first", text: "By phone, before dispatch" },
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
  const stock = {
    in_stock: { label: "In stock", icon: "check", look: "bg-[#e4f5ea] text-[#0b6634]" },
    on_order: { label: "Available on order", icon: "phone", look: "bg-[#fbf1d9] text-[#6f4e00]" },
    out_of_stock: { label: "Out of stock", icon: "close", look: "bg-danger/10 text-danger" },
  }[p.stock_status];
  const url = `${site.url}/product/${p.slug}`;

  return (
    <div className="shell-wide pt-4 lg:pt-5">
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
            availability: `https://schema.org/${{ in_stock: "InStock", on_order: "BackOrder", out_of_stock: "OutOfStock" }[p.stock_status]}`,
            seller: { "@id": `${site.url}/#business` },
          },
        }}
      />}
      <div className="panel px-5 py-2.5"><Breadcrumbs trail={[{ name: "Shop", href: "/shop" }, { name: p.category.name, href: `/category/${p.category.slug}` }, { name: p.name, href: `/product/${p.slug}` }]} /></div>

      <div className="panel mt-4 grid gap-6 p-4 sm:p-6 md:grid-cols-2 lg:mt-5 lg:grid-rows-[auto_1fr] lg:gap-x-10 lg:p-8 xl:gap-x-12">
        <div className="lg:row-span-2"><Gallery images={p.images} name={p.name} icon={p.category.icon} /></div>
        <div className="min-w-0">
          <div className="flex min-h-8 flex-wrap items-center justify-between gap-x-4">
            {p.brand ? <Link href={`/shop?brand=${p.brand.slug}`} className="py-1 text-sm font-semibold tracking-widest text-steel uppercase hover:text-ink hover:underline">{p.brand.name}</Link> : <Link href={`/category/${p.category.slug}`} className="min-w-0 truncate py-1 text-steel hover:text-ink hover:underline">{p.category.name}</Link>}
            <p className={`flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-copy font-medium ${stock.look}`}>
              <Icon name={stock.icon} className="size-4" />{stock.label}
            </p>
          </div>
          <h1 className="mt-2 text-2xl font-semibold sm:text-3xl xl:text-[2.1rem]">{p.name}</h1>
          {p.sku && <p className="mt-2 text-steel">Model: <span className="text-ink">{p.sku}</span></p>}
          <p className="mt-4 text-lg text-pretty">{p.short_description}</p>

          <BuyBox className="@container mt-5 rounded-xl border border-line bg-mist p-4 sm:p-5">
            {p.price === null ? (
              <>
                <p className="font-display text-lg font-medium">Ask for today&apos;s price</p>
                <p className="text-steel">On WhatsApp, by phone or by email.</p>
              </>
            ) : <Price price={p.price} className="text-3xl sm:text-[2.1rem]" />}
            {p.price !== null && <div className="mt-4"><AddToCart product={p} withQuantity /></div>}
            <div className="mt-4 grid grid-cols-[1fr_auto] gap-2.5 @sm:grid-cols-[1fr_1fr_auto]">
              <Inquire product={p} className={`${p.price === null ? "btn-dark" : "btn-line"} px-3 whitespace-nowrap @max-sm:col-span-2`} />
              <a href={productWhatsapp(p)} target="_blank" rel="noopener" className="btn bg-[#0f8545] px-3 text-white hover:bg-[#0c6f39]"><WhatsAppIcon />WhatsApp</a>
              <WishlistButton product={p} className="btn-line w-12 px-0" />
            </div>
          </BuyBox>
        </div>
        <ul className="grid content-start gap-4 min-[26rem]:grid-cols-2 md:max-lg:col-span-2">
          {promises.map((m) => (
            <li key={m.label} className="flex items-center gap-3">
              <span className="grid size-11 shrink-0 place-items-center rounded-full bg-[#e8eaea] text-coal-950"><Icon name={m.icon} /></span>
              <span className="min-w-0 leading-snug font-medium">{m.label}<span className="block text-sm font-normal text-steel">{m.text}</span></span>
            </li>
          ))}
        </ul>
      </div>

      <div className={`mt-4 grid gap-4 lg:mt-5 lg:gap-5 ${p.description && specs.length > 0 ? "md:grid-cols-2" : ""}`}>
        {p.description && (
          <section className="panel flex flex-col p-5 lg:p-8">
            <h2 className="mb-3 text-2xl">About this product</h2>
            <div className="rich mb-6 max-w-[68ch]" dangerouslySetInnerHTML={{ __html: p.description }} />
            <div className="mt-auto flex flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-lg bg-mist p-4">
              <p className="leading-snug font-medium">Not sure what your site needs?<span className="block font-normal text-steel">Our team visits and checks it for free.</span></p>
              <Link href="/contact" className="btn-line whitespace-nowrap">Book a free survey</Link>
            </div>
          </section>
        )}
        {specs.length > 0 && (
          <section className="panel p-5 lg:p-8">
            <h2 className="mb-4 text-2xl">Specifications</h2>
            <table className="w-full text-left">
              <tbody>
                {specs.map(([key, value]) => (
                  <tr key={key} className="align-top odd:bg-mist">
                    <th scope="row" className="w-2/5 rounded-l-lg py-3 pr-3 pl-4 font-medium text-steel">{key}</th>
                    <td className="rounded-r-lg py-3 pr-4">{value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}
      </div>

      {related.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-5 text-2xl sm:text-3xl">Related products</h2>
          <ProductGrid products={related} row />
        </section>
      )}
    </div>
  );
}
