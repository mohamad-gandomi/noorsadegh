import type { BlogArticle } from "@/types/store"
import { pccRequest, pccRequestWithMeta } from "@/lib/pcc/client"

export interface PccBlogCategoryRaw {
  id: string
  name: string
  slug: string
  description?: string | null
  image?: string | null
}

export interface PccBlogPostRaw {
  id: string
  title: string
  slug: string
  content: string
  excerpt?: string | null
  featuredImage?: string | null
  status?: string
  publishedAt?: string | null
  createdAt?: string | null
  category?: PccBlogCategoryRaw | null
}

function estimateReadTime(content: string): string {
  const plain = content.replace(/<[^>]*>/g, " ").trim()
  const words = plain ? plain.split(/\s+/).length : 0
  const minutes = Math.max(2, Math.ceil(words / 180))
  return `${minutes.toLocaleString("fa-IR")} دقیقه مطالعه`
}

function splitLegacyContent(rawContent: string): { html: boolean; paragraphs: string[] } {
  const trimmed = (rawContent || "").trim()
  if (/<\s*(h[1-6]|p|ul|ol|li|blockquote|div|section)\b/i.test(trimmed)) {
    return { html: true, paragraphs: [] }
  }
  return {
    html: false,
    paragraphs: trimmed
      .split(/\n{2,}/)
      .map((item) => item.trim())
      .filter(Boolean),
  }
}

export interface LiveBlogPost extends BlogArticle {
  id: string
  categorySlug: string
  publishedAt?: string
  rawContent: string
  isHtmlContent: boolean
}

export function mapPccBlogPost(raw: PccBlogPostRaw): LiveBlogPost {
  const parsed = splitLegacyContent(raw.content || "")
  const safeImage =
    raw.featuredImage && raw.featuredImage.trim()
      ? raw.featuredImage.trim()
      : "/images/product-storage.jpg"

  return {
    id: raw.id,
    slug: raw.slug,
    category: raw.category?.name || "مجله نورصادق",
    categorySlug: raw.category?.slug || "guide",
    readTime: estimateReadTime(raw.content || ""),
    title: raw.title,
    excerpt:
      raw.excerpt?.trim() ||
      (raw.content || "").replace(/<[^>]*>/g, " ").slice(0, 140).trim(),
    image: safeImage,
    content: parsed.paragraphs,
    rawContent: raw.content || "",
    isHtmlContent: parsed.html,
    publishedAt: raw.publishedAt || raw.createdAt || undefined,
  }
}

export async function fetchBlogPosts(limit = 20): Promise<LiveBlogPost[]> {
  const res = await pccRequestWithMeta<PccBlogPostRaw[] | { items?: PccBlogPostRaw[] }>(
    `/blog/posts?page=1&limit=${Math.min(50, limit)}`
  )
  const list = Array.isArray(res.data) ? res.data : res.data?.items || []
  return list.map(mapPccBlogPost)
}

export async function fetchBlogPostBySlug(slug: string): Promise<LiveBlogPost | null> {
  try {
    const raw = await pccRequest<PccBlogPostRaw>(
      `/blog/posts/${encodeURIComponent(decodeURIComponent(slug))}`
    )
    if (!raw?.slug) return null
    return mapPccBlogPost(raw)
  } catch {
    return null
  }
}

export async function fetchBlogCategories(): Promise<PccBlogCategoryRaw[]> {
  const raw = await pccRequest<PccBlogCategoryRaw[]>("/blog/categories")
  return Array.isArray(raw) ? raw : []
}
