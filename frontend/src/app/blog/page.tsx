import React from "react"
import Link from "next/link"
import Image from "next/image"
import { ArrowLeft } from "lucide-react"
import { BLOG_ARTICLES } from "@/data/blog"

export default function BlogPage() {
  return (
    <div className="max-w-site mx-auto px-3.5 lg:px-6 pt-5 lg:pt-8 space-y-6">
      <div>
        <span className="text-[11px] font-extrabold text-brand-primary block">ایده، تجربه، انتخاب بهتر</span>
        <h1 className="text-[22px] lg:text-[28px] font-black text-brand-ink">مجله نورصادق</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {BLOG_ARTICLES.map((post) => (
          <article key={post.slug} className="rounded-card border border-brand-line overflow-hidden bg-white">
            <Link href={`/blog/${post.slug}`} className="relative block h-[176px] bg-brand-soft">
              <Image src={post.image} alt={post.title} fill sizes="400px" className="object-cover" />
            </Link>
            <div className="p-4 space-y-2">
              <div className="flex justify-between text-[10px] text-brand-muted">
                <span className="text-brand-primary font-extrabold">{post.category}</span>
                <span>{post.readTime}</span>
              </div>
              <h2 className="text-sm font-extrabold text-brand-ink">
                <Link href={`/blog/${post.slug}`}>{post.title}</Link>
              </h2>
              <p className="text-xs text-brand-muted leading-6">{post.excerpt}</p>
              <Link href={`/blog/${post.slug}`} className="inline-flex items-center gap-1 text-xs font-extrabold text-brand-primary">
                ادامه مطلب <ArrowLeft className="w-3.5 h-3.5" />
              </Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  )
}
