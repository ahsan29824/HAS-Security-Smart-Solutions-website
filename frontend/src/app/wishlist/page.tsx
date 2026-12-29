import type { Metadata } from "next";
import { PageIntro } from "@/components/page-parts";
import { WishlistView } from "@/components/wishlist-ui";

export const metadata: Metadata = { title: "Your Wishlist", robots: { index: false } };

export default function WishlistPage() {
  return (<><PageIntro title="Your wishlist" trail={[{ name: "Wishlist", href: "/wishlist" }]} /><WishlistView /></>);
}
