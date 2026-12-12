import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  // Sebi's fan map moved into the fan's Hartă tab.
  async redirects() {
    return [
      { source: "/map", destination: "/app/harta", permanent: false },
      // The interventions now live on the results page.
      { source: "/interventii", destination: "/rezultate#interventii", permanent: false },
    ];
  },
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
