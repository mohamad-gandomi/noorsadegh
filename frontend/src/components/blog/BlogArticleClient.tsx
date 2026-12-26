"use client"

import React, { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { ArrowLeftIcon, ShieldIcon, UserIcon } from "@/components/common/BrandIcons"
import { Breadcrumb } from "@/components/common/Breadcrumb"
import {
  fetchBlogPostBySlug,
  fetchBlogPosts,
  type LiveBlogPost,
} from "@/lib/pcc/blog"
import {
  fetchEntityComments,
  submitEntityComment,
  type PublicComment,
} from "@/lib/pcc/comments"
import { BLOG_ARTICLES } from "@/data/blog"

interface ParsedSection {
  id: string
  heading?: string
  body: string
}

function parsePlainSections(text: string): ParsedSection[] {
  const blocks = (text || "")
    .split(/\n{2,}/)
    .map((b) => b.trim())
    .filter(Boolean)

  return blocks.map((block, idx) => {
    const colonIdx = block.indexOf(":")
    if (block.startsWith("## ")) {
      const lines = block.split("\n")
      return {
        id: `section-${idx + 1}`,
        heading: lines[0].replace(/^##\s+/, "").trim(),
        body: lines.slice(1).join("\n").trim(),
      }
    }
    if (idx > 0 && colonIdx > 0 && colonIdx < 48 && !block.slice(0, colonIdx).includes(".")) {
      return {
        id: `section-${idx + 1}`,
        heading: block.slice(0, colonIdx).trim(),
        body: block.slice(colonIdx + 1).trim(),
      }
    }
    return { id: `section-${idx + 1}`, body: block }
  })
}

export function BlogArticleClient({ slug }: { slug: string }) {
  const [post, setPost] = useState<LiveBlogPost | null>(null)
  const [related, setRelated] = useState<LiveBlogPost[]>([])
  const [loading, setLoading] = useState(true)
  const [progress, setProgress] = useState(0)

  // نظرات واقعی از PCC
  const [comments, setComments] = useState<PublicComment[]>([])
  const [authorName, setAuthorName] = useState("")
  const [commentBody, setCommentBody] = useState("")
  const [busy, setBusy] = useState(false)
  const [statusMsg, setStatusMsg] = useState("")

  useEffect(() => {
    let active = true
    setLoading(true)
    Promise.all([
      fetchBlogPostBySlug(slug),
      fetchBlogPosts(6).catch(() => []),
      fetchEntityComments("blog", slug).catch(() => null),
    ])
      .then(([found, allPosts, commentsRes]) => {
        if (!active) return
        if (found) {
          setPost(found)
        } else {
          const fallback = BLOG_ARTICLES.find((a) => a.slug === slug)
          if (fallback) {
            setPost({
              ...fallback,
              id: fallback.slug,
              categorySlug: "guide",
              rawContent: fallback.content.join("\n\n"),
              isHtmlContent: false,
            })
          }
        }
        if (allPosts.length > 0) {
          setRelated(allPosts.filter((p) => p.slug !== slug).slice(0, 4))
        } else {
          setRelated(
            BLOG_ARTICLES.filter((a) => a.slug !== slug).map((a) => ({
              ...a,
              id: a.slug,
              categorySlug: "guide",
              rawContent: a.content.join("\n\n"),
              isHtmlContent: false,
            }))
          )
        }
        setComments(commentsRes?.items || [])
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [slug])

  // نوار پیشرفت مطالعه مطابق blog-detail.html
  useEffect(() => {
    const onScroll = () => {
      const el = document.documentElement
      const max = el.scrollHeight - el.clientHeight
      if (max <= 0) return setProgress(0)
      setProgress(Math.min(100, Math.max(0, Math.round((window.scrollY / max) * 100))))
    }
    window.addEventListener("scroll", onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  const sections = useMemo(
    () => (post && !post.isHtmlContent ? parsePlainSections(post.rawContent) : []),
    [post]
  )

  const tocItems = useMemo(
    () => sections.filter((s) => Boolean(s.heading)),
    [sections]
  )

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault()
    if (commentBody.trim().length < 10) {
      setStatusMsg("متن دیدگاه باید حداقل ۱۰ کاراکتر باشد.")
      return
    }
    setBusy(true)
    setStatusMsg("")
    try {
      await submitEntityComment({
        entityType: "blog",
        entityId: slug,
        authorName,
        body: commentBody,
      })
      setAuthorName("")
      setCommentBody("")
      setStatusMsg("دیدگاه شما ثبت شد و پس از تأیید مدیر نمایش داده می‌شود.")
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : "ثبت دیدگاه ناموفق بود.")
    } finally {
      setBusy(false)
    }
  }

  if (loading) {
    return (
      <div className="max-w-site mx-auto px-4 py-16 text-center text-xs text-brand-muted">
        در حال بارگذاری مقاله...
      </div>
    )
  }

  if (!post) {
    return (
      <div className="max-w-site mx-auto px-4 py-16 text-center space-y-3">
        <h1 className="text-xl font-black text-brand-ink">مقاله پیدا نشد</h1>
        <Link
          href="/blog"
          className="inline-flex h-10 px-5 items-center rounded-xl bg-brand-primary text-white text-xs font-extrabold"
        >
          بازگشت به مجله
        </Link>
      </div>
    )
  }

  return (
    <>
      {/* نوار پیشرفت مطالعه */}
      <div
        role="progressbar"
        aria-label="پیشرفت مطالعه مقاله"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progress}
        className="fixed z-[80] top-0 inset-x-0 h-[3px] pointer-events-none bg-brand-primary/10"
      >
        <span
          className="block h-full bg-gradient-to-l from-[#56A0FF] to-brand-primary transition-[width] duration-150"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="max-w-site mx-auto px-3.5 lg:px-6 pt-5 lg:pt-7 pb-14">
        <Breadcrumb
          items={[
            { label: "خانه", href: "/" },
            { label: "مجله نورصادق", href: "/blog" },
            { label: post.title },
          ]}
        />

        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_270px] items-start gap-6">
          <div className="min-w-0 space-y-5">
            <article className="overflow-hidden rounded-[17px] border border-brand-line bg-white">
              <div className="relative w-full aspect-[16/8] max-h-[420px] bg-[#EDF3FC]">
                <Image
                  src={post.image}
                  alt={post.title}
                  fill
                  sizes="(max-width: 1024px) 100vw, 900px"
                  priority
                  className="object-cover"
                />
              </div>

              <div className="p-5 sm:p-7 lg:p-9 space-y-4">
                <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#8A97A9]">
                  <strong className="text-brand-primary font-extrabold">{post.category}</strong>
                  <span>{post.readTime}</span>
                  <span>مجله نورصادق</span>
                </div>

                <h1 className="text-[22px] sm:text-[28px] lg:text-[34px] font-black text-brand-ink leading-[1.45]">
                  {post.title}
                </h1>

                {post.excerpt && (
                  <p className="text-[13.5px] leading-8 text-[#66788F]">{post.excerpt}</p>
                )}

                <div className="pt-2 text-[13px] leading-9 text-[#5F6F86] space-y-4">
                  {post.isHtmlContent ? (
                    <div
                      className="space-y-4 [&_h2]:text-[18px] [&_h2]:font-black [&_h2]:text-brand-ink [&_h2]:mt-6 [&_h2]:mb-1 [&_ul]:list-disc [&_ul]:pr-5"
                      dangerouslySetInnerHTML={{ __html: post.rawContent }}
                    />
                  ) : (
                    sections.map((section) => (
                      <section key={section.id} id={section.id} className="scroll-mt-36 space-y-1.5">
                        {section.heading && (
                          <h2 className="text-[18px] font-black text-brand-ink pt-2">
                            {section.heading}
                          </h2>
                        )}
                        {section.body && (
                          <p className="whitespace-pre-line">{section.body}</p>
                        )}
                      </section>
                    ))
                  )}
                </div>
              </div>
            </article>

            {/* بخش دیدگاه خوانندگان (متصل به PCC) */}
            <section
              id="articleComments"
              aria-labelledby="articleCommentsTitle"
              className="p-5 sm:p-6 rounded-[17px] border border-brand-line bg-white space-y-4"
            >
              <div className="flex items-end justify-between gap-3">
                <div>
                  <span className="text-[10.5px] font-extrabold text-brand-primary block">
                    گفت‌وگو
                  </span>
                  <h2
                    id="articleCommentsTitle"
                    className="text-[19px] font-black text-brand-ink inline-flex items-center gap-2"
                  >
                    دیدگاه خوانندگان
                    <span className="min-w-[23px] h-[23px] px-1.5 rounded-full bg-[#EEF4FF] text-brand-primary text-[11px] font-black grid place-items-center tabular-nums">
                      {comments.length.toLocaleString("fa-IR")}
                    </span>
                  </h2>
                </div>
                <a
                  href="#articleCommentForm"
                  className="inline-flex items-center gap-1 text-[11px] font-extrabold text-brand-primary"
                >
                  <span>ثبت دیدگاه</span>
                  <ArrowLeftIcon className="w-3.5 h-3.5" />
                </a>
              </div>

              {comments.length === 0 ? (
                <div className="min-h-[70px] p-4 rounded-[11px] border border-dashed border-[#D8E2F0] bg-[#FAFBFD] flex items-center justify-center gap-2 text-xs text-[#8290A3]">
                  <UserIcon className="w-4 h-4 text-[#91A8C8]" />
                  <span>هنوز دیدگاهی ثبت نشده است؛ شما اولین نفر باشید.</span>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {comments.map((c) => (
                    <article
                      key={c.id}
                      className="p-3.5 rounded-[11px] border border-[#E8EDF4] bg-[#FCFDFE] flex items-start gap-3"
                    >
                      <span className="w-9 h-9 rounded-full bg-[#EAF2FF] text-brand-primary text-sm font-black grid place-items-center shrink-0">
                        {c.authorName.trim().slice(0, 1) || "خ"}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <strong className="text-xs font-extrabold text-brand-ink">
                            {c.authorName}
                          </strong>
                          <time className="text-[10px] text-[#97A2B1]">
                            {new Date(c.createdAt).toLocaleDateString("fa-IR")}
                          </time>
                        </div>
                        <p className="mt-1 text-xs text-[#5F6F86] leading-7 whitespace-pre-wrap">
                          {c.body}
                        </p>
                      </div>
                    </article>
                  ))}
                </div>
              )}

              <form
                id="articleCommentForm"
                onSubmit={handleSubmitComment}
                className="pt-4 border-t border-[#EDF1F6] space-y-3"
              >
                <h3 className="text-[14px] font-black text-brand-ink">دیدگاه خود را بنویسید</h3>
                <div className="p-2.5 rounded-xl border border-[#DCE8F8] bg-[#F4F8FF] text-[#526780] text-[10.5px] leading-6 flex items-start gap-2">
                  <ShieldIcon className="w-4 h-4 text-brand-primary shrink-0 mt-0.5" />
                  <span>دیدگاه شما پس از ثبت، جهت بررسی و تأیید مدیر در سامانه ثبت می‌شود.</span>
                </div>

                <div className="grid grid-cols-1 gap-3">
                  <label className="space-y-1 text-[11px] font-extrabold text-[#5F6F86] sm:max-w-xs">
                    <span>نام نمایشی</span>
                    <input
                      required
                      minLength={2}
                      maxLength={60}
                      value={authorName}
                      onChange={(e) => setAuthorName(e.target.value)}
                      className="w-full h-10 px-3 rounded-[9px] border border-[#E1E7F0] text-xs outline-none focus:border-[#9BB9E2]"
                    />
                  </label>
                  <label className="space-y-1 text-[11px] font-extrabold text-[#5F6F86]">
                    <span>متن دیدگاه</span>
                    <textarea
                      required
                      minLength={10}
                      maxLength={1000}
                      rows={4}
                      value={commentBody}
                      onChange={(e) => setCommentBody(e.target.value)}
                      placeholder="نظر یا پرسش خود را بنویسید (حداقل ۱۰ کاراکتر)..."
                      className="w-full p-3 rounded-[9px] border border-[#E1E7F0] text-xs outline-none focus:border-[#9BB9E2]"
                    />
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={busy}
                  className="h-10 px-5 rounded-xl bg-brand-primary hover:bg-brand-primary-hover text-white text-xs font-extrabold inline-flex items-center gap-1.5 disabled:opacity-50"
                >
                  <span>{busy ? "در حال ارسال..." : "ثبت دیدگاه"}</span>
                  <ArrowLeftIcon className="w-3.5 h-3.5" />
                </button>
                {statusMsg && (
                  <p role="status" className="text-xs text-[#526780] font-semibold">
                    {statusMsg}
                  </p>
                )}
              </form>
            </section>
          </div>

          {/* سایدبار فهرست مطالب + مطالب مرتبط مطابق blog-detail.html */}
          <aside className="lg:sticky lg:top-[152px] space-y-3 order-first lg:order-last">
            {tocItems.length > 0 && (
              <section className="p-4 rounded-[14px] border border-[#E2EAF5] bg-[#F7F9FC]">
                <h2 className="text-xs font-black text-brand-ink mb-2">فهرست مطالب</h2>
                <ol className="list-decimal pr-4 space-y-1.5 text-[11px] text-[#A6B1BF]">
                  {tocItems.map((item) => (
                    <li key={item.id}>
                      <a
                        href={`#${item.id}`}
                        className="text-[#718198] hover:text-brand-primary leading-6 transition-colors"
                      >
                        {item.heading}
                      </a>
                    </li>
                  ))}
                </ol>
              </section>
            )}

            <section className="p-4 rounded-[14px] border border-[#E2EAF5] bg-[#F7F9FC] space-y-2.5">
              <h2 className="text-xs font-black text-brand-ink">بیشتر در مجله</h2>
              <div className="space-y-2">
                {related.map((item) => (
                  <Link
                    key={item.slug}
                    href={`/blog/${encodeURIComponent(item.slug)}`}
                    className="block text-[11px] text-[#718198] hover:text-brand-primary leading-6 transition-colors"
                  >
                    {item.title}
                  </Link>
                ))}
              </div>
              <Link
                href="/products"
                className="pt-3 mt-2 border-t border-[#E3EAF4] flex items-center justify-between text-[11px] font-extrabold text-brand-primary"
              >
                <span>مشاهده محصولات فروشگاه</span>
                <ArrowLeftIcon className="w-3.5 h-3.5" />
              </Link>
            </section>
          </aside>
        </div>
      </div>
    </>
  )
}
