"use client";

import { Poppins } from "next/font/google";
import { Logo } from "@/components/icons";
import { Trouble } from "@/components/trouble";
import { site } from "@/lib/site";
import "./globals.css";

const poppins = Poppins({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-poppins" });

/** Replaces the whole page when even the header and its menus cannot load. */
export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="en-PK" className={poppins.variable}>
      <body>
        <title>{`This page could not load | ${site.name}`}</title>
        <header className="border-b border-line">
          {/* A full page load, because the app itself has failed. */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <div className="shell py-3.5"><a href="/" aria-label={`${site.name}, home`} className="inline-block"><Logo /></a></div>
        </header>
        <main><Trouble retry={retry} /></main>
      </body>
    </html>
  );
}
