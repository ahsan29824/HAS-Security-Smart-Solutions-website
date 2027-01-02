export const site = {
  name: "HAS Security Smart Solutions",
  owner: "Hasan Ansari",
  tagline: "Smart Security For A Safer Tomorrow",
  taglineUrdu: "Karachi Ka Apna Security Expert",
  description:
    "CCTV cameras, fire alarms, access control, door phones, POS, automatic gates and networking in Karachi. Shop online or book a free site survey.",
  phone: "0371-2456183",
  phoneIntl: "+923712456183",
  whatsapp: "923712456183",
  email: "hasanansarisolution@gmail.com",
  street: "Shop 16A, Mobile Market, Sector 12, Orangi Town",
  city: "Karachi",
  postcode: "75800",
  map: "https://www.google.com/maps?cid=15953744507720054620",
  social: [
    { name: "Facebook", icon: "facebook", href: "https://www.facebook.com/hasanansarisecuritysmartsolution" },
    { name: "Instagram", icon: "instagram", href: "https://www.instagram.com/has.security.solutions" },
  ],
  url: (process.env.SITE_URL ?? "http://localhost:3000").replace(/\/$/, ""),
};

export const address = `${site.street}, ${site.city} ${site.postcode}`;

export const whatsappLink = (text: string) => `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}`;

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
