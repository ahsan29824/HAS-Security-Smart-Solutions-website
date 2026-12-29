import Link from "next/link";
import { LegalPage, type Section } from "@/components/page-parts";
import { pageMeta } from "@/lib/meta";
import { site, whatsappLink } from "@/lib/site";

export const metadata = pageMeta({
  title: "Data Deletion Instructions",
  description: "How to ask HAS Security Smart Solutions to delete your account, requests and contact details, and what happens after you ask.",
  path: "/data-deletion",
});

const subject = "Data deletion request";
const sections: Section[] = [
  { id: "what", title: "What we can delete", body: <p>Your account, your saved address, the requests you sent through this website, and our messages with you.</p> },
  { id: "how", title: "How to ask", body: (
    <>
      <p>Send an <a href={`mailto:${site.email}?subject=${encodeURIComponent(subject)}`}>email to {site.email}</a> with the subject &ldquo;{subject}&rdquo;, or a <a href={whatsappLink("Assalam o Alaikum, please delete my data.\nMy name:\nWhat to delete:\n")} target="_blank" rel="noopener">message on WhatsApp</a>. Tell us:</p>
      <ul>
        <li>your full name,</li>
        <li>the phone number or email you used with us,</li>
        <li>what you want deleted, or simply &ldquo;all my data&rdquo;.</li>
      </ul>
    </>
  ) },
  { id: "next", title: "What happens next", body: <p>We first check that the request really comes from you, for example by calling the number on your account. Then we delete the data and tell you when it is done.</p> },
  { id: "keep", title: "What we may keep", body: <p>We may need to keep the record of a sale for our accounts, for tax, or to settle a dispute. We keep only that record, and only for as long as it is needed.</p> },
  { id: "device", title: "Data on your own device", body: <p>Your cart and wishlist are stored in your browser and not with us. Clear the data of this website in your browser settings to remove them. See the <Link href="/privacy#cookies">cookies section</Link> for details.</p> },
];

export default function DataDeletionPage() {
  return <LegalPage title="Data deletion" text="How to have your details removed from our records." href="/data-deletion" updated="29 December 2026" sections={sections} />;
}
