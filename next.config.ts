import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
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
