import Link from "next/link";
import { LegalPage, type Section } from "@/components/page-parts";
import { pageMeta } from "@/lib/meta";
import { site } from "@/lib/site";

export const metadata = pageMeta({
  title: "Terms of Service",
  description: "How prices, orders, delivery, installation, payment and warranty work when you buy from HAS Security Smart Solutions in Karachi.",
  path: "/terms",
});

const sections: Section[] = [
  { id: "about", title: "About these terms", body: <p>These terms apply when you use this website, ask us for a price or order from {site.name}, Karachi. If we give you a written quote, the quote comes first wherever the two differ.</p> },
  { id: "products", title: "Products and prices", body: <p>We take care to describe products correctly, but makers change models and packaging, so small differences are possible. Where a product shows no price, ask us for today&apos;s price. A price and the stock are final once we confirm them to you.</p> },
  { id: "orders", title: "Orders", body: <p>After you order, we call the number you gave us to confirm the products, the total and the delivery. The order is agreed at that point. If we cannot supply something, we tell you and you pay nothing for it. To change or cancel an order, call us before it is sent.</p> },
  { id: "payment", title: "Payment", body: <p>You can pay by cash on delivery or bank transfer. Ask us for the account details on <span className="whitespace-nowrap">{site.phone}</span> before you transfer money, and do not trust account details that reach you from any other number.</p> },
  { id: "delivery", title: "Delivery and installation", body: (
    <>
      <p>Delivery and fitting charges are not part of the product price. We confirm them by phone before anything is sent.</p>
      <p>For an installation, please make sure that we can reach the site, that there is electricity, and that you have permission for drilling and cabling if the building is not yours.</p>
    </>
  ) },
  { id: "warranty", title: "Warranty and returns", body: <p>Warranty depends on the product and its maker. We tell you the warranty and return terms of each product before you buy, so please ask and keep your receipt. Check the parcel when it arrives and tell us straight away if something is damaged or missing. Use the <Link href="/support">support form</Link> for a claim.</p> },
  { id: "use-of-systems", title: "Using your security system", body: (
    <>
      <p>A camera, alarm or lock lowers a risk but cannot remove it. Please test your system regularly and keep it maintained.</p>
      <p>You are responsible for using cameras lawfully and with respect for the privacy of neighbours, staff and visitors, and for keeping your passwords safe.</p>
    </>
  ) },
  { id: "website", title: "Using this website", body: <p>Please give correct details, keep your account password to yourself, and do not try to damage the website or misuse its forms. Brand names and logos belong to their owners.</p> },
  { id: "law", title: "Law and contact", body: <p>The laws of Pakistan apply to these terms. If something goes wrong, talk to us first: call <a href={`tel:${site.phoneIntl}`}>{site.phone}</a> or write to <a href={`mailto:${site.email}`}>{site.email}</a>. Our <Link href="/privacy">privacy policy</Link> explains how we handle your details.</p> },
];

export default function TermsPage() {
  return <LegalPage title="Terms of service" text="How prices, orders, delivery and installation work with us." href="/terms" updated="29 December 2026" sections={sections} />;
}
