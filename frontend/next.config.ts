import type { NextConfig } from "next";

const backend = new URL(process.env.BACKEND_PUBLIC_URL ?? "http://localhost:8000");
const LOCAL = ["localhost", "127.0.0.1"];
const isLocal = LOCAL.includes(backend.hostname);

// Vercel runs only this storefront. Until API_URL points to a public Laravel server,
// the site uses the saved catalogue in src/data and sends enquiries to WhatsApp.
const api = new URL(process.env.API_URL || "http://localhost:8000/api/v1");
const snapshot = Boolean(process.env.VERCEL) && LOCAL.includes(api.hostname);

const given = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const siteUrl = vercelHost && LOCAL.includes(new URL(given).hostname) ? `https://${vercelHost}` : given;

const needsBackend = ["/login", "/register", "/forgot-password", "/reset-password", "/account", "/order/:path*"];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  env: { SNAPSHOT: snapshot ? "1" : "", SITE_URL: siteUrl },
  images: {
    remotePatterns: [new URL("/storage/**", backend)],
    qualities: [75, 88],
    // Next.js refuses images from local addresses. Only needed on a developer's computer.
    dangerouslyAllowLocalIP: isLocal && !snapshot,
  },
  turbopack: {
    root: __dirname,
    rules: { "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" } },
  },
  async redirects() {
    if (snapshot) return needsBackend.map((source) => ({ source, destination: "/contact", permanent: false }));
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
