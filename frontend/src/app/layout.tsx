import type { Metadata, Viewport } from "next";
import { Poppins } from "next/font/google";
import { BackToTop } from "@/components/back-to-top";
import { CartDrawer } from "@/components/cart-ui";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { WhatsAppIcon } from "@/components/icons";
import { JsonLd } from "@/components/page-parts";
import { pricesShown } from "@/lib/api";
import { generalWhatsapp, site } from "@/lib/site";
import "./globals.css";

const poppins = Poppins({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-poppins" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name} | CCTV, Fire Alarm & Access Control in Karachi`, template: "%s | HAS Security" },
  description: site.description,
  openGraph: { siteName: site.name, locale: "en_PK", type: "website" },
  twitter: { card: "summary_large_image" },
};
export const viewport: Viewport = { themeColor: "#071226" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-PK" className={poppins.variable}>
      <body className="flex min-h-dvh flex-col">
        <a href="#main" className="sr-only z-50 bg-white p-3 focus:not-sr-only focus:absolute">Skip to content</a>
        <JsonLd
          data={{
            "@type": ["LocalBusiness", "HomeAndConstructionBusiness"],
            additionalType: "https://en.wikipedia.org/wiki/Security_company",
            "@id": `${site.url}/#business`,
            name: site.name,
            slogan: site.tagline,
            description: site.description,
            url: site.url,
            image: `${site.url}/opengraph-image`,
            logo: `${site.url}/apple-icon`,
            telephone: "+92-371-2456183",
            email: site.email,
            address: { "@type": "PostalAddress", addressLocality: "Karachi", addressRegion: "Sindh", addressCountry: "PK" },
            areaServed: { "@type": "City", name: "Karachi" },
            currenciesAccepted: "PKR",
          }}
        />
        <JsonLd data={{ "@type": "WebSite", "@id": `${site.url}/#website`, name: site.name, alternateName: "HAS Security", url: site.url, inLanguage: "en-PK", publisher: { "@id": `${site.url}/#business` } }} />
        <Header />
        <main id="main" className="flex-1">{children}</main>
        <Footer />
        {(await pricesShown()) && <CartDrawer />}
        <BackToTop />
        <a href={generalWhatsapp} target="_blank" rel="noopener" aria-label="Chat with us on WhatsApp" className="fixed right-4 bottom-4 z-30 grid size-14 place-items-center rounded-full bg-[#1fa855] text-white shadow-lg shadow-navy-950/30 hover:bg-[#178a45]">
          <WhatsAppIcon className="size-8" />
        </a>
      </body>
    </html>
  );
}
