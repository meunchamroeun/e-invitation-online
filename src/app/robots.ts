import type { MetadataRoute } from "next";
export default function robots(): MetadataRoute.Robots {
  const base = process.env.APP_URL || "http://localhost:3000";
  return {
    rules: [
      {
        userAgent: ["facebookexternalhit", "Facebot", "Meta-ExternalAgent", "Twitterbot", "TelegramBot", "WhatsApp"],
        allow: ["/", "/i/", "/e/", "/api/media/", "/templates/"],
        disallow: ["/dashboard", "/admin", "/preview"],
      },
      {
        userAgent: "*",
        allow: ["/", "/api/media/", "/templates/"],
        disallow: ["/i/", "/e/", "/dashboard", "/admin", "/preview", "/api/", "/t/"],
      },
    ],
    sitemap: `${base}/sitemap.xml`,
  };
}
