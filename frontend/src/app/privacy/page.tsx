import Link from "next/link";
import { LegalPage, type Section } from "@/components/page-parts";
import { pageMeta } from "@/lib/meta";
import { site } from "@/lib/site";

export const metadata = pageMeta({
  title: "Cookie and Privacy Policy",
  description: "What HAS Security Smart Solutions stores when you visit, send a request, create an account or place an order, and how to have it deleted.",
  path: "/privacy",
});

const mail = <a href={`mailto:${site.email}`}>{site.email}</a>;

const sections: Section[] = [
  { id: "what-we-collect", title: "What we collect", body: (
    <>
      <p>You can look around this website without telling us who you are. We store only what you type into a form:</p>
      <ul>
        <li><strong>Requests and support:</strong> your name, phone number, message, and your email and area if you add them.</li>
        <li><strong>Orders:</strong> your name, phone number, address, city, note, the products you order and how you want to pay. Email is optional.</li>
        <li><strong>Accounts:</strong> your name, email, phone number, password, and an address if you save one. The password is stored in a scrambled form that we cannot read.</li>
      </ul>
      <p>We never ask for a bank card number on this website.</p>
    </>
  ) },
  { id: "how-we-use-it", title: "How we use it", body: <p>We use your details to call you back, prepare a price, deliver and install your order, give support afterwards, and keep records of our sales. We do not sell your details.</p> },
  { id: "who-sees-it", title: "Who else sees it", body: (
    <>
      <p>Our own team sees your request. We share only what is needed with:</p>
      <ul>
        <li>the companies that host this website and carry our email,</li>
        <li>a courier, if one delivers your order,</li>
        <li>the authorities, if the law requires it.</li>
      </ul>
      <p>If you write to us on WhatsApp, WhatsApp handles that message under its own privacy policy.</p>
    </>
  ) },
  { id: "cookies", title: "Cookies", body: (
    <>
      <p>We have no advertising or tracking cookies. What we use:</p>
      <ul>
        <li><strong>Login cookies:</strong> two cookies, set only when you log in. They keep you logged in for up to 30 days and are removed when you log out.</li>
        <li><strong>Browser storage:</strong> your cart, your wishlist and the fact that you closed the cookie message. This stays on your own device.</li>
      </ul>
      <p>You can clear both at any time in the settings of your browser. You will then be logged out, and your cart and wishlist will be empty.</p>
    </>
  ) },
  { id: "how-long", title: "How long we keep it", body: <p>We keep requests and accounts for as long as we need them to serve you, and order records for as long as we need them for our accounts, service and any legal duty.</p> },
  { id: "your-choices", title: "Your choices", body: <p>You can ask to see, correct or delete what we hold about you. You can change your name, phone and address yourself in <Link href="/account">your account</Link>. To delete your data, follow the <Link href="/data-deletion">data deletion steps</Link>.</p> },
  { id: "other-websites", title: "Links to other websites", body: <p>Some pages link to other websites, such as Hikvision or WhatsApp. This policy does not cover them.</p> },
  { id: "changes", title: "Changes and contact", body: <p>If this policy changes, the new version appears here with a new date. For any question, write to {mail} or call <a href={`tel:${site.phoneIntl}`}>{site.phone}</a>.</p> },
];

export default function PrivacyPage() {
  return <LegalPage title="Cookie and privacy policy" text="What we store, why we store it, and how to have it removed." href="/privacy" updated="29 December 2026" sections={sections} />;
}
