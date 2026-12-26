import type { MetadataRoute } from "next"
import { SITE_URL } from "@/lib/pcc/client"
import { BLOG_ARTICLES } from "@/data/blog"

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes = ["", "/products", "/quick-order", "/blog", "/contact"].map((path) => ({
    url: `${SITE_URL}${path}`,
    changeFrequency: "weekly" as const,
    priority: path === "" ? 1 : 0.8,
  }))

  const blogRoutes = BLOG_ARTICLES.map((post) => ({
    url: `${SITE_URL}/blog/${post.slug}`,
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }))

  return [...staticRoutes, ...blogRoutes]
}
