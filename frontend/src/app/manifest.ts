import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: site.name, short_name: "HAS Security", description: site.description, start_url: "/", display: "browser",
    background_color: "#ffffff", theme_color: "#071226",
    icons: [{ src: "/icon.svg", type: "image/svg+xml", sizes: "any" }, { src: "/apple-icon", type: "image/png", sizes: "180x180" }],
  };
}
