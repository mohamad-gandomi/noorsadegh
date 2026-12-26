"use client"

import React, { useEffect, useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { ArrowLeftIcon } from "@/components/common/BrandIcons"
import { Breadcrumb } from "@/components/common/Breadcrumb"
import { PageHero } from "@/components/common/PageHero"
import { fetchBlogPosts, type LiveBlogPost } from "@/lib/pcc/blog"
import { BLOG_ARTICLES } from "@/data/blog"

export default function BlogPage() {
  const [posts, setPosts] = useState<LiveBlogPost[] | null>(null)

  useEffect(() => {
    fetchBlogPosts(20)
      .then((list) => setPosts(list))
      .catch(() => setPosts([]))
  }, [])

  const displayPosts =
    posts && posts.length > 0
      ? posts
      : BLOG_ARTICLES.map((a) => ({
          ...a,
          id: a.slug,
          categorySlug: "guide",
          rawContent: a.content.join("\n\n"),
          isHtmlContent: false,
        }))

  return (
    <div className="max-w-site mx-auto px-3.5 lg:px-6 pt-5 lg:pt-7 pb-14">
      <Breadcrumb items={[{ label: "خانه", href: "/" }, { label: "مجله نورصادق" }]} />

      <PageHero
        eyebrow="ایده، تجربه، انتخاب بهتر"
        title="مجله نورصادق"
        description="راهنماهای کوتاه برای انتخاب، استفاده و خرید محصولات خانه و آشپزخانه."
        action={
          <Link
            href="/products"
            className="h-11 px-5 rounded-xl bg-brand-primary hover:bg-brand-primary-hover text-white text-xs font-extrabold inline-flex items-center gap-2 shadow-brand-btn"
          >
            <span>رفتن به فروشگاه</span>
            <ArrowLeftIcon className="w-4 h-4" />
          </Link>
        }
      />

      <div className="mb-5 flex items-end justify-between gap-4">
        <div>
          <span className="text-[11px] font-extrabold text-brand-primary block">
            دانستنی‌های کاربردی
          </span>
          <h2 className="text-[22px] lg:text-[26px] font-black text-brand-ink">تازه در مجله</h2>
        </div>
        <span className="text-[11px] text-[#98A4B4]">مقاله‌های راهنما برای خانه و همکاران</span>
      </div>

      {posts === null ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[0, 1, 2].map((idx) => (
            <div
              key={idx}
              className="h-[340px] rounded-card border border-brand-line bg-brand-pale/60 animate-pulse"
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {displayPosts.map((post) => (
            <article
              key={post.slug}
              className="rounded-card border border-brand-line overflow-hidden bg-white flex flex-col hover:-translate-y-1 hover:shadow-brand transition-all"
            >
              <Link
                href={`/blog/${encodeURIComponent(post.slug)}`}
                className="relative block h-[200px] bg-brand-soft overflow-hidden"
              >
                <Image
                  src={post.image}
                  alt={post.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 400px"
                  className="object-cover"
                />
                <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-white/90 text-brand-primary text-[9.5px] font-extrabold shadow-sm">
                  {post.category}
                </span>
              </Link>
              <div className="flex-1 p-4 flex flex-col gap-2">
                <div className="flex justify-between text-[10px] text-[#95A0B0]">
                  <span className="text-brand-primary font-extrabold">{post.category}</span>
                  <span>{post.readTime}</span>
                </div>
                <h3 className="text-[14.5px] font-extrabold text-brand-ink leading-relaxed">
                  <Link href={`/blog/${encodeURIComponent(post.slug)}`}>{post.title}</Link>
                </h3>
                <p className="text-xs text-[#8895A7] leading-6 line-clamp-2">{post.excerpt}</p>
                <Link
                  href={`/blog/${encodeURIComponent(post.slug)}`}
                  className="mt-auto pt-2 inline-flex items-center gap-1 text-xs font-extrabold text-brand-primary"
                >
                  <span>ادامه مطلب</span>
                  <ArrowLeftIcon className="w-3.5 h-3.5" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
