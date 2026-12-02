import type { NextConfig } from "next";

// Static export: the whole site is plain HTML/JSON, so it can be hosted for free
// (GitHub Pages, Vercel, Netlify, Cloudflare Pages) and rebuilt after each data refresh.
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
