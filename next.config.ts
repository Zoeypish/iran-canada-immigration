import type { NextConfig } from "next";

// Public pages are still pre-rendered at build time. Professional accounts and the
// admin page run on the server (Vercel functions) and talk to Supabase.
const nextConfig: NextConfig = {
  trailingSlash: true,
  images: { unoptimized: true },
  async redirects() {
    return [
      // The old Vercel address moves permanently to the custom domain, same path.
      // Preview deployments use other *.vercel.app names and are not affected.
      {
        source: "/:path*",
        has: [{ type: "host", value: "iran-canada-immigration.vercel.app" }],
        destination: "https://www.iranflynorth.com/:path*",
        permanent: true,
      },
      { source: "/", destination: "/fa/", permanent: true },
      // News became the home page (Dec 2026); story, topic and RSS URLs under /news/ are unchanged.
      { source: "/:locale(fa|en)/news", destination: "/:locale/", permanent: true },
    ];
  },
};

export default nextConfig;
