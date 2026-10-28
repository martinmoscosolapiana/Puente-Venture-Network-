import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      // Import data/districts.geojson as plain JSON.
      "*.geojson": { loaders: [], as: "*.json" },
    },
  },
};

export default nextConfig;
