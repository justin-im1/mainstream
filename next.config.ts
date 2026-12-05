import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  // Let phones on the same Wi-Fi load the dev server (development only).
  allowedDevOrigins: ["192.168.*.*"],
  // Browsers still ask for /favicon.ico; serve the stripe icon there too.
  async rewrites() {
    return [{ source: "/favicon.ico", destination: "/icon.svg" }];
  },
  partialPrefetching: true,
  // Standard protective headers on every page and API response.
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          // the game can't be shown inside another site's frame (stops click-tricking)
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
          // browsers must treat files as the type we say, never guess
          { key: "X-Content-Type-Options", value: "nosniff" },
          // other sites only learn "mainstreamgame.com", not which page someone came from
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          // the game never needs the camera, microphone or location
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
