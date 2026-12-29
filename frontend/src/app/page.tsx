import { BannerDeck } from "@/components/banner-deck";
import { pageMeta } from "@/lib/meta";
import { site } from "@/lib/site";

const title = "CCTV Cameras, Fire Alarm and Access Control in Karachi | HAS Security";
export const metadata = { ...pageMeta({ title, description: site.description, path: "/" }), title: { absolute: title } };

export default function HomePage() {
  return (
    <>
      <h1 className="sr-only">HAS Security Smart Solutions: CCTV, fire alarm, access control, POS and automatic gates in Karachi</h1>
      <BannerDeck />
    </>
  );
}
