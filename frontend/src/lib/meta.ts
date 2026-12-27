import type { Metadata } from "next";
import { site } from "./site";

/** Search and sharing details for a public page. Next.js does not merge openGraph with the layout, so it is written out in full. */
export function pageMeta({ title, description, path, images }: { title: string; description?: string; path: string; images?: string[] }): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title, description, url: path, siteName: site.name, locale: "en_PK", type: "website",
      images: images?.length ? images : [{ url: "/opengraph-image", width: 1200, height: 630, alt: `${site.name}, Karachi` }],
    },
  };
}

/** Joins the sentences that fit in a search result, so none is cut in the middle. */
export function describe(...sentences: (string | null | undefined)[]) {
  let text = "";
  for (const s of sentences.filter(Boolean).flatMap((t) => t!.split(/(?<=[.?!])\s+/))) {
    const next = text ? `${text} ${s}` : s;
    if (next.length > 160) continue;
    text = next;
  }
  return text || undefined;
}
