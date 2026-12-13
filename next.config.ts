import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  // Sebi's fan pages moved into the fan's app, under /app (src/components/nav.ts). A query goes along (/map?friend=).
  async redirects() {
    return [
      { source: "/map", destination: "/app/harta", permanent: false },
      { source: "/missions", destination: "/app/harta?mod=misiuni", permanent: false },
      { source: "/hunts", destination: "/app/harta?mod=comoara", permanent: false },
      // Misiuni and the treasure hunt are switches on the fan's map (src/components/nav.ts, MAP_MODES).
      { source: "/app/misiuni", destination: "/app/harta?mod=misiuni", permanent: false },
      { source: "/app/comoara", destination: "/app/harta?mod=comoara", permanent: false },
      { source: "/pass", destination: "/app/pass", permanent: false },
      { source: "/shop/orders", destination: "/app/shop/comenzi", permanent: false },
      { source: "/shop", destination: "/app/shop", permanent: false },
      // The fan's Wallet became Pass.
      { source: "/app/wallet", destination: "/app/pass", permanent: false },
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
