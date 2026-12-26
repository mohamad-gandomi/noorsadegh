"use client"

import React, { useEffect, useState } from "react"
import Link from "next/link"
import Image from "next/image"
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Headphones,
  Pause,
  Play,
  ReceiptText,
  ShieldCheck,
  Truck,
} from "lucide-react"
import { useCatalog } from "@/context/CatalogContext"
import { DesktopProductCard } from "@/components/product/DesktopProductCard"
import { BLOG_ARTICLES } from "@/data/blog"
import { fetchBlogPosts, type LiveBlogPost } from "@/lib/pcc/blog"

const HERO_SLIDES = [
  {
    eyebrow: "تأمین مستقیم برای فروشگاه‌ها و همکاران",
    title: "تولید و پخش",
    highlight: "لوازم ریز آشپزخانه",
    subtitle: "تنوعی کامل از ظروف و ابزارهای کاربردی، با قیمت همکاری و ارسال مطمئن به سراسر ایران.",
    image: "/images/hero-products.jpg",
    ctaHref: "/products",
    ctaLabel: "مشاهده محصولات",
  },
  {
    eyebrow: "ظروف نگهداری و نظم‌دهنده‌ها",
    title: "نظم بهتر،",
    highlight: "انتخابی کاربردی‌تر",
    subtitle: "ظروف نگهداری بادوام و کاربردی برای آشپزخانه‌های مرتب‌تر؛ مناسب خرید تکی و عمده.",
    image: "/images/product-storage.jpg",
    ctaHref: "/products?category=storage",
    ctaLabel: "دیدن محصولات",
  },
  {
    eyebrow: "ویژه فروشگاه‌ها و کسب‌وکارها",
    title: "خرید عمده آسان،",
    highlight: "قیمت مناسب همکاران",
    subtitle: "برای دریافت لیست قیمت همکاری، مشاوره خرید عمده و هماهنگی ارسال در سراسر ایران کنار شما هستیم.",
    image: "/images/product-cookware.jpg",
    ctaHref: "/contact#partner-inquiry",
    ctaLabel: "درخواست همکاری",
  },
]

const BENEFITS = [
  { icon: Truck, title: "ارسال به سراسر کشور", sub: "سریع و مطمئن تا مقصد شما" },
  { icon: ReceiptText, title: "فاکتور رسمی", sub: "شفافیت در تمام مراحل خرید" },
  { icon: ShieldCheck, title: "تضمین کیفیت", sub: "انتخاب‌شده برای مصرف روزانه" },
  { icon: Headphones, title: "پشتیبانی پاسخ‌گو", sub: "همراه شما از سفارش تا تحویل" },
]

const PARTNERS = [
  { name: "آریا", sub: "پلاست" },
  { name: "نوین", sub: "خانه" },
  { name: "پارسیان", sub: "پلاستیک" },
  { name: "سپید", sub: "پلاست" },
  { name: "پارس", sub: "ظروف" },
  { name: "آذین", sub: "کالا" },
]

export function DesktopHome() {
  const { products, categories, status, refresh } = useCatalog()
  const [slideIndex, setSlideIndex] = useState(0)
  const [playing, setPlaying] = useState(true)
  const [blogPosts, setBlogPosts] = useState<LiveBlogPost[]>([])

  useEffect(() => {
    fetchBlogPosts(3)
      .then((list) => setBlogPosts(list))
      .catch(() => setBlogPosts([]))
  }, [])

  useEffect(() => {
    if (!playing) return
    const timer = setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % HERO_SLIDES.length)
    }, 6000)
    return () => clearInterval(timer)
  }, [playing])

  const deals = products.filter((p) => Boolean(p.discountPercent)).slice(0, 4)
  const featured = products.slice(0, 4)
  const moreProducts = products.slice(4, 8)
  const activeSlide = HERO_SLIDES[slideIndex]

  return (
    <div className="max-w-site mx-auto px-6">
      {/* هیرو اسلایدر */}
      <section className="relative isolate min-h-[365px] mt-7 overflow-hidden rounded-[25px] text-white bg-gradient-to-l from-[#062A66] via-brand-primary to-[#1760BD] shadow-brand-lg flex items-center">
        <Image
          src={activeSlide.image}
          alt=""
          fill
          sizes="1240px"
          priority
          className="object-cover object-center transition-all duration-700"
        />
        <div
          className="absolute inset-0 z-[1]"
          style={{
            background:
              "linear-gradient(270deg, rgba(5,31,74,0.97) 0%, rgba(5,37,86,0.92) 34%, rgba(4,55,120,0.72) 56%, rgba(4,62,133,0.18) 84%, rgba(4,62,133,0.04) 100%)",
          }}
        />
        <div className="relative z-[2] w-[62%] max-w-[700px] py-12 px-[74px]">
          <span className="inline-flex items-center gap-2 text-[#D1E2FC] text-[12.5px] font-semibold mb-2">
            <i className="w-2 h-2 rounded-full bg-[#9CC4FF] ring-4 ring-[#9CC4FF]/20" />
            {activeSlide.eyebrow}
          </span>
          <h1 className="text-[42px] font-black leading-[1.35] tracking-tight">
            {activeSlide.title}
            <br />
            <em className="not-italic text-[#C5DAFA]">{activeSlide.highlight}</em>
          </h1>
          <p className="mt-3 mb-5 max-w-[500px] text-[13.5px] leading-8 text-white/85">
            {activeSlide.subtitle}
          </p>
          <div className="flex items-center gap-3">
            <Link
              href={activeSlide.ctaHref}
              className="h-11 px-5 rounded-xl bg-white text-brand-primary text-[13.5px] font-extrabold inline-flex items-center gap-2 hover:bg-brand-pale transition-all"
            >
              <span>{activeSlide.ctaLabel}</span>
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <Link
              href="/contact"
              className="h-11 px-5 rounded-xl border border-white/45 bg-white/10 backdrop-blur text-white text-[13.5px] font-extrabold inline-flex items-center hover:bg-white/20 transition-all"
            >
              دریافت لیست قیمت
            </Link>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setSlideIndex((i) => (i - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)}
          aria-label="بنر قبلی"
          className="absolute z-10 right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full border border-white/35 bg-[#03193A]/35 backdrop-blur grid place-items-center hover:bg-[#03193A]/65 transition-colors"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
        <button
          type="button"
          onClick={() => setSlideIndex((i) => (i + 1) % HERO_SLIDES.length)}
          aria-label="بنر بعدی"
          className="absolute z-10 left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full border border-white/35 bg-[#03193A]/35 backdrop-blur grid place-items-center hover:bg-[#03193A]/65 transition-colors"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <div className="absolute z-10 left-1/2 -translate-x-1/2 bottom-4 flex items-center gap-2">
          {HERO_SLIDES.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`بنر ${i + 1}`}
              onClick={() => setSlideIndex(i)}
              className={`h-2 rounded-full transition-all ${
                i === slideIndex ? "w-6 bg-white" : "w-2 bg-white/55"
              }`}
            />
          ))}
        </div>
        <button
          type="button"
          onClick={() => setPlaying((p) => !p)}
          aria-label={playing ? "توقف اسلایدر" : "پخش اسلایدر"}
          className="absolute z-10 left-5 bottom-3 w-8 h-8 rounded-full border border-white/35 bg-[#03193A]/35 backdrop-blur grid place-items-center hover:bg-[#03193A]/65 transition-colors"
        >
          {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
        </button>
      </section>

      {/* مزایای خرید */}
      <section className="grid grid-cols-4 gap-3.5 mt-6">
        {BENEFITS.map((b) => {
          const Icon = b.icon
          return (
            <div
              key={b.title}
              className="min-h-[76px] p-3.5 rounded-[14px] border border-brand-line bg-white flex items-center gap-3 hover:-translate-y-0.5 hover:border-[#C8DAF5] hover:shadow-brand transition-all"
            >
              <span className="w-[42px] h-[42px] rounded-xl bg-brand-soft text-brand-primary grid place-items-center shrink-0">
                <Icon className="w-5 h-5" />
              </span>
              <span className="min-w-0">
                <strong className="block text-[12.5px] font-extrabold text-brand-ink">
                  {b.title}
                </strong>
                <small className="text-[10.5px] text-[#8B97A8]">{b.sub}</small>
              </span>
            </div>
          )
        })}
      </section>

      {/* دسته‌بندی محصولات */}
      {categories.length > 0 && (
        <section className="mt-16">
          <div className="flex items-end justify-between mb-6">
            <div>
              <span className="text-[11px] font-extrabold text-brand-primary block mb-1">
                خرید آسان، انتخاب کامل
              </span>
              <h2 className="text-[26px] font-black text-brand-ink">دسته‌بندی محصولات</h2>
              <p className="text-[12.5px] text-brand-muted mt-1">
                محصول موردنظرتان را سریع و راحت پیدا کنید.
              </p>
            </div>
            <Link href="/products" className="inline-flex items-center gap-1.5 text-[11.5px] font-extrabold text-brand-primary hover:gap-2.5 transition-all">
              <span>همه دسته‌ها</span>
              <ArrowLeft className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-3 xl:grid-cols-6 gap-4">
            {categories.slice(0, 6).map((cat) => (
              <Link
                key={cat.id}
                href={`/products?category=${encodeURIComponent(cat.slug)}`}
                className="group relative p-3 rounded-card border border-brand-line bg-white hover:-translate-y-1 hover:border-[#C8D9F3] hover:shadow-brand transition-all"
              >
                <div className="relative h-[112px] rounded-[11px] overflow-hidden bg-[#F0F5FD]">
                  <Image
                    src={cat.image || "/images/product-storage.jpg"}
                    alt={cat.name}
                    fill
                    sizes="200px"
                    className="object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="mt-2.5 pl-7">
                  <strong className="block text-[12.5px] font-extrabold text-brand-ink truncate">
                    {cat.name}
                  </strong>
                  {cat.description && (
                    <small className="text-[10px] text-[#96A1B0] line-clamp-1">
                      {cat.description}
                    </small>
                  )}
                </div>
                <span className="absolute left-2.5 bottom-3 w-6 h-6 rounded-full bg-[#F2F6FD] text-brand-primary grid place-items-center group-hover:bg-brand-primary group-hover:text-white transition-colors">
                  <ArrowLeft className="w-3.5 h-3.5" />
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* محصولات شگفت‌انگیز */}
      {deals.length > 0 && (
        <section className="mt-16 p-6 rounded-[21px] border border-[#EBD59F] bg-gradient-to-br from-[#FFF9E9] via-[#FFF3D9] to-[#F8FAFD] shadow-[0_14px_34px_rgba(138,99,24,0.07)]">
          <div className="flex items-center justify-between mb-6">
            <div>
              <span className="text-[11px] font-extrabold text-[#A87512] block mb-1">
                فرصت‌های قیمت ویژه
              </span>
              <h2 className="text-[25px] font-black text-brand-ink">محصولات شگفت‌انگیز</h2>
            </div>
            <span className="px-3 py-1.5 rounded-full border border-[#BE8F26]/25 bg-white/80 text-[#946513] text-[10.5px] font-extrabold">
              پیشنهادهای ویژه
            </span>
          </div>
          <div
            className={`grid gap-4 ${
              deals.length === 1
                ? "grid-cols-1 max-w-[300px] mx-auto"
                : deals.length === 2
                  ? "grid-cols-2 max-w-[620px] mx-auto"
                  : deals.length === 3
                    ? "grid-cols-3"
                    : "grid-cols-4"
            }`}
          >
            {deals.map((p) => (
              <DesktopProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* بنرهای پرومو دوتایی */}
      <section className="grid grid-cols-2 gap-4 mt-12">
        <Link
          href="/products?category=cookware"
          className="relative isolate min-h-[164px] p-6 rounded-[19px] bg-gradient-to-l from-brand-dark to-brand-primary text-white flex items-center gap-5 overflow-hidden hover:-translate-y-0.5 hover:shadow-brand-lg transition-all"
        >
          <span className="relative w-[104px] h-[104px] rounded-full overflow-hidden ring-4 ring-white/15 shrink-0">
            <Image src="/images/product-cookware.jpg" alt="ظروف پخت‌وپز" fill sizes="104px" className="object-cover" />
          </span>
          <div>
            <small className="text-white/75 text-[11.5px]">آماده‌اید برای آشپزی بهتر؟</small>
            <strong className="block text-[21px] font-black mt-0.5">ظروف پخت‌وپز کاربردی</strong>
            <span className="inline-flex items-center gap-1.5 mt-3 text-[11.5px] font-bold">
              دیدن مجموعه <ArrowLeft className="w-4 h-4" />
            </span>
          </div>
        </Link>

        <Link
          href="/products?category=storage"
          className="relative isolate min-h-[164px] p-6 rounded-[19px] border border-[#E8EEF8] bg-gradient-to-l from-[#F3F7FF] to-[#E7F0FF] text-brand-ink flex items-center gap-5 overflow-hidden hover:-translate-y-0.5 hover:shadow-brand transition-all"
        >
          <span className="relative w-[104px] h-[104px] rounded-full overflow-hidden ring-4 ring-brand-primary/10 shrink-0">
            <Image src="/images/product-storage.jpg" alt="باکس‌ها و ظروف نگهداری" fill sizes="104px" className="object-cover" />
          </span>
          <div>
            <small className="text-[#7C899C] text-[11.5px]">منظم‌تر از همیشه</small>
            <strong className="block text-[21px] font-black mt-0.5">باکس‌ها و ظروف نگهداری</strong>
            <span className="inline-flex items-center gap-1.5 mt-3 text-[11.5px] font-bold text-brand-primary">
              مشاهده محصولات <ArrowLeft className="w-4 h-4" />
            </span>
          </div>
        </Link>
      </section>

      {/* پرفروش‌ترین‌ها */}
      <section className="mt-16">
        <div className="flex items-end justify-between mb-6">
          <div>
            <span className="text-[11px] font-extrabold text-brand-primary block mb-1">
              محبوبِ همکاران
            </span>
            <h2 className="text-[26px] font-black text-brand-ink">پرفروش‌ترین‌ها</h2>
          </div>
          <Link href="/products" className="inline-flex items-center gap-1.5 text-[11.5px] font-extrabold text-brand-primary">
            <span>مشاهده همه محصولات</span>
            <ArrowLeft className="w-4 h-4" />
          </Link>
        </div>
        {status === "error" ? (
          <div className="p-8 rounded-card border border-dashed border-rose-200 bg-rose-50/50 text-center space-y-3">
            <p className="text-sm font-bold text-rose-700">
              دریافت اطلاعات محصولات از سرور انجام نشد.
            </p>
            <button
              type="button"
              onClick={() => void refresh()}
              className="h-9 px-4 rounded-xl bg-brand-primary text-white text-xs font-extrabold hover:bg-brand-primary-hover transition-colors"
            >
              تلاش مجدد
            </button>
          </div>
        ) : status === "loading" ? (
          <div className="grid grid-cols-4 gap-4">
            {[0, 1, 2, 3].map((idx) => (
              <div
                key={idx}
                className="h-[390px] rounded-card border border-brand-line bg-brand-pale/60 animate-pulse"
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-4 gap-4">
            {featured.map((p) => (
              <DesktopProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </section>

      {/* منتخب بعدی */}
      {moreProducts.length > 0 && (
        <section className="mt-16">
          <div className="flex items-end justify-between mb-6">
            <div>
              <span className="text-[11px] font-extrabold text-brand-primary block mb-1">
                برای خانه‌ای گرم‌تر
              </span>
              <h2 className="text-[26px] font-black text-brand-ink">منتخب نورصادق</h2>
            </div>
            <Link href="/products" className="inline-flex items-center gap-1.5 text-[11.5px] font-extrabold text-brand-primary">
              <span>دیدن مجموعه</span>
              <ArrowLeft className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-4 gap-4">
            {moreProducts.map((p) => (
              <DesktopProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* برندهای همکار */}
      <section className="mt-16">
        <div className="flex items-center justify-between mb-4">
          <div>
            <span className="text-[11px] font-extrabold text-brand-primary block">
              همراهان تجاری ما
            </span>
            <h2 className="text-[22px] font-black text-brand-ink">برندهای معتبر همکار ما</h2>
          </div>
          <span className="text-[11.5px] text-[#98A4B4]">عرضه‌کننده برندهای منتخب</span>
        </div>
        <div className="grid grid-cols-6 gap-3">
          {PARTNERS.map((b) => (
            <div
              key={b.name}
              className="min-h-[72px] rounded-[13px] border border-[#EDF0F5] bg-white flex items-center justify-center gap-1.5 text-[#718099] hover:border-[#C9D9F2] hover:text-brand-primary transition-colors"
            >
              <b className="text-[18px] font-black">{b.name}</b>
              <small className="text-[9.5px] text-[#A2ADBC] font-bold">{b.sub}</small>
            </div>
          ))}
        </div>
      </section>

      {/* آمار */}
      <section className="grid grid-cols-4 mt-10 py-3">
        {[
          { num: "۱۲+", label: "سال تجربه در پخش" },
          { num: "۱۲۰۰+", label: "محصول متنوع" },
          { num: "۵۰۰+", label: "همکار و مشتری وفادار" },
          { num: "۳۱", label: "استان تحت پوشش" },
        ].map((s, idx) => (
          <div
            key={s.label}
            className={`text-center py-3 ${idx > 0 ? "border-r border-dashed border-[#DDE4EF]" : ""}`}
          >
            <strong className="block text-[30px] font-black text-brand-primary leading-tight">
              {s.num}
            </strong>
            <small className="text-[11.5px] text-[#8A97A9]">{s.label}</small>
          </div>
        ))}
      </section>

      {/* وبلاگ */}
      <section className="mt-14">
        <div className="flex items-end justify-between mb-6">
          <div>
            <span className="text-[11px] font-extrabold text-brand-primary block mb-1">
              ایده، تجربه، انتخاب بهتر
            </span>
            <h2 className="text-[26px] font-black text-brand-ink">از وبلاگ نورصادق</h2>
          </div>
          <Link href="/blog" className="inline-flex items-center gap-1.5 text-[11.5px] font-extrabold text-brand-primary">
            <span>همه مقاله‌ها</span>
            <ArrowLeft className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-3 gap-4">
          {(blogPosts.length > 0 ? blogPosts : BLOG_ARTICLES).map((post) => (
            <article key={post.slug} className="rounded-card border border-brand-line overflow-hidden bg-white hover:-translate-y-1 hover:shadow-brand transition-all">
              <Link href={`/blog/${post.slug}`} className="relative block h-[170px] overflow-hidden bg-brand-soft">
                <Image src={post.image} alt={post.title} fill sizes="400px" className="object-cover" />
                <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-white/85 text-brand-primary text-[9.5px] font-extrabold">
                  {post.category}
                </span>
              </Link>
              <div className="p-4">
                <div className="flex items-center justify-between text-[9.5px] text-[#95A0B0]">
                  <span className="text-brand-primary font-extrabold">{post.category}</span>
                  <span>{post.readTime}</span>
                </div>
                <h3 className="mt-2 text-[14px] font-extrabold text-brand-ink leading-relaxed">
                  <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                </h3>
                <p className="mt-1 text-[11px] text-[#8895A7] line-clamp-2">{post.excerpt}</p>
                <Link href={`/blog/${post.slug}`} className="inline-flex items-center gap-1 mt-3 text-[11px] font-extrabold text-brand-primary">
                  ادامه مطلب <ArrowLeft className="w-3.5 h-3.5" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* بنر دعوت به همکاری */}
      <section className="mt-14 p-9 rounded-brand bg-gradient-to-l from-brand-dark to-brand-primary text-white flex items-center justify-between gap-8">
        <div>
          <span className="text-[#BFD8FA] text-[11.5px] font-bold">همکاری با نورصادق</span>
          <h2 className="text-[25px] font-black mt-1">همین امروز همکار ما شوید</h2>
          <p className="text-white/75 text-[12px] mt-1">
            برای دریافت قیمت همکاری و هماهنگی خرید عمده، درخواست خود را ثبت کنید تا با شما تماس بگیریم.
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <Link
            href="/contact#partner-inquiry"
            className="h-11 px-5 rounded-xl bg-white text-brand-primary text-[13px] font-extrabold inline-flex items-center gap-2 hover:bg-brand-soft transition-colors"
          >
            درخواست همکاری <ArrowLeft className="w-4 h-4" />
          </Link>
          <Link
            href="/contact"
            className="h-11 px-5 rounded-xl border border-white/40 text-white text-[13px] font-extrabold inline-flex items-center hover:bg-white/10 transition-colors"
          >
            تماس با ما
          </Link>
        </div>
      </section>
    </div>
  )
}
