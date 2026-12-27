export const site = {
  name: "HAS Security Smart Solutions",
  tagline: "Smart Security For A Safer Tomorrow",
  taglineUrdu: "Karachi Ka Apna Security Expert",
  description:
    "CCTV cameras, fire alarms, access control, door phones, POS, automatic gates and networking in Karachi. Shop online or book a free site survey.",
  phone: "0371-2456183",
  phoneIntl: "+923712456183",
  whatsapp: "923712456183",
  email: "hasanansarisolution@gmail.com",
  location: "Karachi, Pakistan",
  url: (process.env.SITE_URL ?? "http://localhost:3000").replace(/\/$/, ""),
};

export const whatsappLink = (text: string) => `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}`;

/** True when the site is hosted without the Laravel backend. Set in next.config.ts. */
export const noBackend = process.env.SNAPSHOT === "1";

export const generalWhatsapp = whatsappLink("Assalam o Alaikum, I need help with a security system.");

type Asked = { name: string; slug: string; sku?: string | null; price: number | null };

const productMessage = (p: Asked) =>
  `Assalam o Alaikum, ${p.price === null ? "I want to inquire about" : "I want to order"}: ${p.name}${p.sku ? ` (${p.sku})` : ""}${p.price === null ? "" : `, ${rupees(p.price)}`}\n${site.url}/product/${p.slug}`;

export const productWhatsapp = (p: Asked) => whatsappLink(productMessage(p));

export const productEmail = (p: Asked) =>
  `mailto:${site.email}?subject=${encodeURIComponent(`Inquiry: ${p.name}`)}&body=${encodeURIComponent(`${productMessage(p)}\n\nMy name:\nMy phone:\n`.replace(/\n/g, "\r\n"))}`;

export const rupees = (amount: number) => `Rs. ${amount.toLocaleString("en-PK")}`;

export const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Karachi" });
