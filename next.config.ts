import type { NextConfig } from "next";

/**
 * Applied to every response. No script-src policy on purpose: the host injects its
 * badge as an inline script, and the app itself never renders user HTML.
 */
const SECURITY_HEADERS = [
  // Nobody can frame the game (clickjacking).
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'; base-uri 'self'; object-src 'none'; form-action 'self'" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
  { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Stamped into the client bundle at build time; versions the service worker per deploy.
  env: { NEXT_PUBLIC_BUILD_ID: process.env.NEXT_PUBLIC_BUILD_ID ?? Date.now().toString(36) },
  // Don't advertise the framework in every response.
  poweredByHeader: false,
  // The floating "N" badge sits on top of the bottom buttons on phones.
  devIndicators: false,
  // The service worker must never be served stale, or users get stuck on an old version.
  async headers() {
    return [
      { source: "/sw.js", headers: [{ key: "Cache-Control", value: "no-cache, no-store, must-revalidate" }] },
      { source: "/:path*", headers: SECURITY_HEADERS },
      // Admin pages must never be stored by the browser, a proxy or the offline worker.
      { source: "/admin/:path*", headers: [{ key: "Cache-Control", value: "no-store, max-age=0" }] },
      { source: "/admin", headers: [{ key: "Cache-Control", value: "no-store, max-age=0" }] },
    ];
  },
  experimental: {
    optimizePackageImports: ["framer-motion", "gsap"],
  },
};

export default nextConfig;
