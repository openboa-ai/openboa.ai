import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/brand";
import { pages } from "@/lib/site-pages";

export default function sitemap(): MetadataRoute.Sitemap {
  return Object.entries(pages).map(([path, page]) => ({
    url: new URL(path, SITE_URL).href,
    images: [SITE_URL + page.image],
    lastModified: new Date("2026-12-16T00:00:00.000Z"),
    changeFrequency: "monthly",
    priority: path === "/" ? 1 : 0.9,
  }));
}
