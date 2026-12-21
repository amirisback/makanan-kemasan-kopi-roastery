import type { MetadataRoute } from "next";
import { seoConfig } from "@/lib/seo";
import roasteryData from "@/data/roastery.json";

const staticRoutes = [
  { path: "", priority: 1, changeFrequency: "daily" as const },
  { path: "/produk", priority: 0.9, changeFrequency: "daily" as const },
  { path: "/langganan", priority: 0.8, changeFrequency: "weekly" as const },
  { path: "/keranjang", priority: 0.5, changeFrequency: "weekly" as const },
  { path: "/checkout", priority: 0.5, changeFrequency: "weekly" as const },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  const staticEntries: MetadataRoute.Sitemap = staticRoutes.map((route) => ({
    url: `${seoConfig.siteUrl}${route.path}`,
    lastModified: now,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));

  const productEntries: MetadataRoute.Sitemap = roasteryData.products.map(
    (product) => ({
      url: `${seoConfig.siteUrl}/produk/${product.slug}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })
  );

  return [...staticEntries, ...productEntries];
}
