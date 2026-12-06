import type { MetadataRoute } from "next";
import { abs } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // Sign-in, dashboards, admin and the email confirmation link are private.
        disallow: ["/fa/pro/", "/en/pro/", "/fa/admin/", "/en/admin/", "/fa/score/my-results/", "/en/score/my-results/", "/auth/"],
      },
    ],
    sitemap: [abs("/sitemap.xml"), abs("/news-sitemap.xml")],
  };
}
