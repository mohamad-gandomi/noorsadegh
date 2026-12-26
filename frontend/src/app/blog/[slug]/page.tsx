import React from "react"
import Link from "next/link"
import Image from "next/image"
import { notFound } from "next/navigation"
import { ArrowRight } from "lucide-react"
import { BLOG_ARTICLES } from "@/data/blog"

export default function BlogDetailPage({ params }: { params: { slug: string } }) {
  const post = BLOG_ARTICLES.find((p) => p.slug === params.slug)
  if (!post) notFound()

  return (
    <article className="max-w-3xl mx-auto px-4 pt-6 space-y-5">
      <Link href="/blog" className="inline-flex items-center gap-1 text-xs font-bold text-brand-primary">
        <ArrowRight className="w-4 h-4" /> بازگشت به مجله
      </Link>
      <div className="space-y-2">
        <span className="text-xs font-extrabold text-brand-primary">{post.category}</span>
        <h1 className="text-2xl lg:text-3xl font-black text-brand-ink leading-snug">{post.title}</h1>
        <p className="text-xs text-brand-muted">{post.readTime}</p>
      </div>
      <div className="relative h-[260px] lg:h-[360px] rounded-[20px] overflow-hidden bg-brand-pale">
        <Image src={post.image} alt={post.title} fill sizes="768px" className="object-cover" />
      </div>
      <div className="space-y-4 text-sm leading-9 text-[#3C4B63]">
        {post.content.map((para, i) => (
          <p key={i}>{para}</p>
        ))}
      </div>
    </article>
  )
}
