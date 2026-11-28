import type { NextConfig } from "next";

// Site 100% estático (specs/site.md §11): `next build` gera a pasta `out/`.
const nextConfig: NextConfig = {
  output: "export",
  images: { unoptimized: true },
  reactStrictMode: true,
};

export default nextConfig;
