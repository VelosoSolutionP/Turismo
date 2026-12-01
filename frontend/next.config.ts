import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: 'standalone', // imagem Docker enxuta
  cacheComponents: true,
  partialPrefetching: true,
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
