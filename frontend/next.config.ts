import type { NextConfig } from "next";

const backend = new URL(process.env.BACKEND_PUBLIC_URL ?? "http://localhost:8000");
const isLocal = ["localhost", "127.0.0.1"].includes(backend.hostname);

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: {
    remotePatterns: [new URL("/storage/**", backend)],
    qualities: [75, 88],
    // Next.js refuses images from local addresses. Only needed on a developer's computer.
    dangerouslyAllowLocalIP: isLocal,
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
