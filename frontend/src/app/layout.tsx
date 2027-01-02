import type { Metadata, Viewport } from "next";
import { Poppins, Roboto } from "next/font/google";
import { AskUs } from "@/components/ask-us";
import { BackToTop } from "@/components/back-to-top";
import { CartDrawer } from "@/components/cart-ui";
import { CookieNotice } from "@/components/cookie-notice";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { WhatsAppIcon } from "@/components/icons";
import { JsonLd } from "@/components/page-parts";
import { pricesShown } from "@/lib/api";
import { generalWhatsapp, site } from "@/lib/site";
import "./globals.css";

const poppins = Poppins({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-poppins" });
const roboto = Roboto({ subsets: ["latin"], variable: "--font-roboto" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name} | CCTV, Fire Alarm & Access Control in Karachi`, template: "%s | HAS Security" },
  description: site.description,
  openGraph: { siteName: site.name, locale: "en_PK", type: "website" },
  twitter: { card: "summary_large_image" },
};
export const viewport: Viewport = { themeColor: "#ffffff" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-PK" className={`${poppins.variable} ${roboto.variable}`}>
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
            address: { "@type": "PostalAddress", streetAddress: site.street, addressLocality: site.city, addressRegion: "Sindh", postalCode: site.postcode, addressCountry: "PK" },
            hasMap: site.map,
            areaServed: { "@type": "City", name: "Karachi" },
            currenciesAccepted: "PKR",
            sameAs: site.social.map((s) => s.href),
          }}
        />
        <JsonLd data={{ "@type": "WebSite", "@id": `${site.url}/#website`, name: site.name, alternateName: "HAS Security", url: site.url, inLanguage: "en-PK", publisher: { "@id": `${site.url}/#business` } }} />
        <Header />
        <main id="main" className="flex-1">{children}</main>
        <Footer />
        {(await pricesShown()) && <CartDrawer />}
        <BackToTop />
        <AskUs />
        <CookieNotice />
        <a href={generalWhatsapp} target="_blank" rel="noopener" aria-label="Chat with us on WhatsApp" className="floating fixed right-4 bottom-4 z-30 flex size-12 items-center justify-center gap-2.5 rounded-full bg-[#0f8545] font-display font-semibold text-white shadow-lg shadow-coal-950/25 transition-colors duration-200 hover:bg-[#0c6f39] xl:h-14 xl:w-auto xl:px-7">
          <WhatsAppIcon className="size-7 xl:size-6" /><span className="max-xl:hidden">WhatsApp</span>
        </a>
      </body>
    </html>
  );
}
