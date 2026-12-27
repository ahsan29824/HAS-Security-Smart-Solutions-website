import type { NextConfig } from "next";

const onVercel = Boolean(process.env.VERCEL);
const isLocalUrl = (url: string) => ["localhost", "127.0.0.1"].includes(new URL(url).hostname);
/** A setting from the environment. Local addresses mean nothing on Vercel, so there the live one is used. */
const address = (value: string | undefined, local: string, live: string | undefined) => {
  const url = value || local;
  return onVercel && live && isLocalUrl(url) ? live : url;
};

const LIVE_BACKEND = "https://has.techblogshub.com";
const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const backend = new URL(address(process.env.BACKEND_PUBLIC_URL, "http://localhost:8000", LIVE_BACKEND));

const nextConfig: NextConfig = {
  poweredByHeader: false,
  env: {
    BACKEND_API: address(process.env.API_URL, "http://localhost:8000/api/v1", `${LIVE_BACKEND}/api/v1`),
    SITE_URL: address(process.env.NEXT_PUBLIC_SITE_URL, "http://localhost:3000", vercelHost && `https://${vercelHost}`),
    USE_SAVED_CATALOGUE: onVercel ? "1" : "",
  },
  images: {
    remotePatterns: [new URL("/storage/**", backend)],
    qualities: [75, 88],
    // Next.js refuses images from local addresses. Only needed on a developer's computer.
    dangerouslyAllowLocalIP: isLocalUrl(backend.href),
  },
  turbopack: {
    root: __dirname,
    rules: { "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" } },
  },
  async redirects() {
    return [{ source: "/admin", destination: new URL("/admin", backend).href, permanent: false }];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
