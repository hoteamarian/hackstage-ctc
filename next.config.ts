import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  // IP-ul laptopului în rețea; actualizează-l dacă se schimbă rețeaua
  allowedDevOrigins: ["192.168.88.126"],
  // Tailwind 4 through the Turbopack loader (same setup as eps).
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
