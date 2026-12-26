import React from "react"
import { BlogArticleClient } from "@/components/blog/BlogArticleClient"

export default function BlogDetailPage({ params }: { params: { slug: string } }) {
  return <BlogArticleClient slug={decodeURIComponent(params.slug)} />
}
