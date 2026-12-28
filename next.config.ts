import type { NextConfig } from "next";
import { STATIC_SECURITY_HEADERS } from "./src/lib/security-headers";

const nextConfig: NextConfig = {
  // The Content Security Policy needs a nonce per request, so src/proxy.ts sets it.
  headers: async () => [{ source: "/(.*)", headers: STATIC_SECURITY_HEADERS }],
  images: {
    // Serve images as-is: skips Next's optimizer, which spends Vercel's
    // image transformation quota. TMDB already serves pre-sized images.
    unoptimized: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "image.tmdb.org",
        pathname: "/t/p/**",
      },
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
      },
    ],
  },
};

export default nextConfig;
