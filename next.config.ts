import type { NextConfig } from "next";

// Public pages are still pre-rendered at build time. Professional accounts and the
// admin page run on the server (Vercel functions) and talk to Supabase.
const nextConfig: NextConfig = {
  trailingSlash: true,
  images: { unoptimized: true },
  async redirects() {
    return [
      { source: "/", destination: "/fa/", permanent: true },
      // News became the home page (Dec 2026); story, topic and RSS URLs under /news/ are unchanged.
      { source: "/:locale(fa|en)/news", destination: "/:locale/", permanent: true },
    ];
  },
};

export default nextConfig;
