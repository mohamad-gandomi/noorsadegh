"use client"

import React, { useEffect, useState } from "react"
import Link from "next/link"
import Image from "next/image"
import {
  ArrowLeftIcon,
  HeadsetIcon,
  PauseIcon,
  PlayIcon,
  ReceiptIcon,
  ShieldIcon,
  TruckIcon,
} from "@/components/common/BrandIcons"
import { useCatalog } from "@/context/CatalogContext"
import { DesktopProductCard } from "@/components/product/DesktopProductCard"
import { BLOG_ARTICLES } from "@/data/blog"
import { fetchBlogPosts, type LiveBlogPost } from "@/lib/pcc/blog"
import { fetchBannerPlacement, resolveMediaUrl, type PccBannerItem } from "@/lib/pcc/banners"
import { submitPartnerInquiry } from "@/lib/pcc/support"
import { isValidIranMobile, normalizePhone } from "@/lib/utils"

const HERO_SLIDES = [
  {
    eyebrow: "تأمین مستقیم برای فروشگاه‌ها و همکاران",
    title: "تولید و پخش",
    highlight: "لوازم ریز آشپزخانه",
    subtitle:
      "تنوعی کامل از ظروف و ابزارهای کاربردی، با قیمت همکاری و ارسال مطمئن به سراسر ایران.",
    image: "/images/hero-products.jpg",
    primaryHref: "/#categories",
    primaryLabel: "مشاهده محصولات",
    secondaryHref: "/contact#partner-inquiry",
    secondaryLabel: "دریافت لیست قیمت",
  },
  {
    eyebrow: "ظروف نگهداری و نظم‌دهنده‌ها",
    title: "نظم بهتر،",
    highlight: "انتخابی کاربردی‌تر",
    subtitle:
      "ظروف نگهداری بادوام و کاربردی برای آشپزخانه‌های مرتب‌تر؛ مناسب خرید تکی و عمده.",
    image: "/images/product-storage.jpg",
    primaryHref: "/#best-sellers",
    primaryLabel: "دیدن محصولات",
    secondaryHref: "/contact#partner-inquiry",
    secondaryLabel: "ثبت سفارش همکاری",
  },
  {
    eyebrow: "ویژه فروشگاه‌ها و کسب‌وکارها",
    title: "خرید عمده آسان،",
    highlight: "قیمت مناسب همکاران",
    subtitle: "از انتخاب محصولات پرکاربرد آشپزخانه تا ثبت سفارش، همراه شما هستیم.",
    image: "/images/product-cookware.jpg",
    primaryHref: "/contact#partner-inquiry",
    primaryLabel: "دریافت لیست قیمت",
    secondaryHref: "/contact",
    secondaryLabel: "تماس با ما",
  },
]

const BENEFITS = [
  { icon: TruckIcon, title: "ارسال به سراسر کشور", sub: "سریع و مطمئن تا مقصد شما" },
  { icon: ReceiptIcon, title: "فاکتور رسمی", sub: "شفافیت در تمام مراحل خرید" },
  { icon: ShieldIcon, title: "تضمین کیفیت", sub: "انتخاب‌شده برای مصرف روزانه" },
  { icon: HeadsetIcon, title: "پشتیبانی پاسخ‌گو", sub: "همراه شما از سفارش تا تحویل" },
]

const PARTNERS = [
  { name: "آریا", sub: "پلاست" },
  { name: "نوین", sub: "خانه" },
  { name: "پارسیان", sub: "پلاستیک" },
  { name: "سپید", sub: "پلاست" },
  { name: "پارس", sub: "ظروف" },
  { name: "آذین", sub: "کالا" },
]

const BLOG_VISUAL_BG = [
  "linear-gradient(130deg, #E7F0FF, #D5E5FC)",
  "linear-gradient(130deg, #F2F5F9, #E5ECF5)",
  "linear-gradient(130deg, #E3EEFC, #C9DCF7)",
]

export function DesktopHome() {
  const { products, categories, status, refresh } = useCatalog()
  const [slideIndex, setSlideIndex] = useState(0)
  const [userPaused, setUserPaused] = useState(false)
  const [pointerPaused, setPointerPaused] = useState(false)
  const [focusPaused, setFocusPaused] = useState(false)
  const [blogPosts, setBlogPosts] = useState<LiveBlogPost[]>([])
  const [heroBanners, setHeroBanners] = useState<PccBannerItem[]>([])
  const [heroIntervalMs, setHeroIntervalMs] = useState<number>(6500)
  const [promo1, setPromo1] = useState<PccBannerItem | null>(null)
  const [promo2, setPromo2] = useState<PccBannerItem | null>(null)

  // فرم «همین امروز همکار ما شوید» متصل به PCC
  const [ctaPhone, setCtaPhone] = useState("")
  const [ctaBusy, setCtaBusy] = useState(false)
  const [ctaError, setCtaError] = useState("")
  const [ctaSuccess, setCtaSuccess] = useState("")

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (prefersReduced) setUserPaused(true)
  }, [])

  useEffect(() => {
    fetchBlogPosts(3)
      .then((list) => setBlogPosts(list))
      .catch(() => setBlogPosts([]))

    fetchBannerPlacement("home-hero").then((res) => {
      if (res?.items?.length) {
        setHeroBanners(res.items)
        if (res.intervalMs && res.intervalMs >= 3000) setHeroIntervalMs(res.intervalMs)
      }
    })
    fetchBannerPlacement("home-promo-1").then((res) => {
      if (res?.items?.[0]) setPromo1(res.items[0])
    })
    fetchBannerPlacement("home-promo-2").then((res) => {
      if (res?.items?.[0]) setPromo2(res.items[0])
    })
  }, [])

  const slides = heroBanners.length > 0
    ? heroBanners.map((b, i) => {
        const parts = (b.displayTitle || "").split("\n")
        return {
          eyebrow: b.eyebrow || HERO_SLIDES[i % HERO_SLIDES.length].eyebrow,
          title: parts[0] || b.altText || HERO_SLIDES[i % HERO_SLIDES.length].title,
          highlight: parts[1] || "",
          subtitle: b.subtitle || "",
          image: resolveMediaUrl(b.imageUrl, HERO_SLIDES[i % HERO_SLIDES.length].image),
          primaryHref: b.buttonUrl || b.linkUrl || "/products",
          primaryLabel: b.buttonText || "مشاهده محصولات",
          secondaryHref: "/contact#partner-inquiry",
          secondaryLabel: i === 2 ? "تماس با ما" : "دریافت لیست قیمت",
        }
      })
    : HERO_SLIDES

  // دقیقاً مطابق script.js گیت‌هاب رضا: اینتروال 6500ms (یا تنظیم‌شده در پنل) و توقف روی hover / focus / pause
  useEffect(() => {
    if (userPaused || pointerPaused || focusPaused || slides.length <= 1) return
    const timer = setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % slides.length)
    }, heroIntervalMs)
    return () => clearInterval(timer)
  }, [userPaused, pointerPaused, focusPaused, slides.length, heroIntervalMs])

  const deals = products.filter((p) => Boolean(p.discountPercent)).slice(0, 4)
  const featured = products.slice(0, 4)
  const moreProducts = products.slice(4, 8)
  const displayBlog = blogPosts.length > 0 ? blogPosts : BLOG_ARTICLES

  const handleCtaSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setCtaError("")
    setCtaSuccess("")
    const cleanPhone = normalizePhone(ctaPhone)
    if (!isValidIranMobile(cleanPhone)) {
      setCtaError("لطفاً شماره موبایل معتبر ۱۱ رقمی (با ۰۹) وارد کنید.")
      return
    }
    setCtaBusy(true)
    try {
      const res = await submitPartnerInquiry({
        name: "درخواست همکاری سریع",
        phone: cleanPhone,
        topic: "درخواست همکاری و لیست قیمت عمده",
        message: `درخواست تماس از فرم صفحه اصلی با شماره ${cleanPhone}`,
      })
      setCtaPhone("")
      setCtaSuccess(
        res.ticketNumber
          ? `درخواست شما با کد پیگیری ${res.ticketNumber} ثبت شد؛ همکاران ما با شما تماس می‌گیرند.`
          : "درخواست شما ثبت شد؛ همکاران ما با شما تماس می‌گیرند."
      )
    } catch (err) {
      setCtaError(err instanceof Error ? err.message : "ثبت درخواست انجام نشد.")
    } finally {
      setCtaBusy(false)
    }
  }

  return (
    <div className="w-[min(100%-48px,1240px)] mx-auto">
      {/* هیرو اسلایدر — انیمیشن cross-fade دقیقاً مطابق styles.css (opacity/visibility 0.55s ease) */}
      <section
        id="heroSlider"
        role="region"
        aria-roledescription="اسلایدر"
        aria-label="بنرهای نورصادق"
        onPointerEnter={() => setPointerPaused(true)}
        onPointerLeave={() => setPointerPaused(false)}
        onFocusCapture={() => setFocusPaused(true)}
        onBlurCapture={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
            setFocusPaused(false)
          }
        }}
        className="relative isolate min-h-[360px] mt-[30px] overflow-hidden rounded-[25px] text-white shadow-[0_20px_45px_rgba(0,71,171,0.16)]"
        style={{
          background: "linear-gradient(112deg, #062A66 0%, #0047AB 56%, #1760BD 100%)",
        }}
      >
        {slides.map((slide, idx) => {
          const isActive = idx === slideIndex % slides.length
          const HeadingTag = idx === 0 ? "h1" : "h2"
          return (
            <article
              key={`${slide.title}-${idx}`}
              aria-hidden={!isActive}
              className={`absolute inset-0 flex items-center overflow-hidden transition-[opacity,visibility] duration-[550ms] ease-in-out ${
                isActive
                  ? "z-[1] opacity-100 visible pointer-events-auto"
                  : "z-0 opacity-0 invisible pointer-events-none"
              }`}
            >
              <Image
                src={slide.image}
                alt=""
                fill
                sizes="1240px"
                priority={idx === 0}
                className="object-cover object-center z-0"
              />
              <div
                className="absolute inset-0 z-[1]"
                style={{
                  background:
                    "linear-gradient(270deg, rgba(5,31,74,0.98) 0%, rgba(5,37,86,0.94) 34%, rgba(4,55,120,0.72) 56%, rgba(4,62,133,0.18) 82%, rgba(4,62,133,0.04) 100%)",
                }}
              />
              <div className="relative z-[2] w-[61%] max-w-[720px] pt-[48px] px-[74px] pb-[61px]">
                <span className="inline-flex items-center gap-[8px] text-[#D1E2FC] text-[12.3px] font-semibold mb-[9px]">
                  <i className="inline-block w-[7px] h-[7px] rounded-full bg-[#9CC4FF] shadow-[0_0_0_5px_rgba(156,196,255,0.13)]" />
                  {slide.eyebrow}
                </span>
                <HeadingTag className="m-0 text-white text-[clamp(32.5px,3.5vw,45.9px)] leading-[1.45] tracking-[-0.7px] font-black">
                  {slide.title}
                  {slide.highlight && (
                    <>
                      <br />
                      <em className="not-italic text-[#C5DAFA]">{slide.highlight}</em>
                    </>
                  )}
                </HeadingTag>
                <p className="max-w-[530px] mt-[12px] mb-[20px] text-white/[0.82] text-[13.4px] leading-[2]">
                  {slide.subtitle}
                </p>
                <div className="flex flex-wrap gap-[10px]">
                  <Link
                    href={slide.primaryHref}
                    className="min-h-[44px] px-[18px] rounded-[12px] border border-white/[0.82] bg-white text-brand-primary text-[13.4px] font-extrabold shadow-[0_7px_18px_rgba(4,24,56,0.14)] inline-flex items-center justify-center gap-[8px] transition-all duration-200 hover:-translate-y-[2px] hover:bg-[#F2F7FF] hover:text-[#003982] hover:shadow-[0_10px_22px_rgba(4,24,56,0.2)] active:translate-y-0 active:scale-[0.98]"
                  >
                    <span>{slide.primaryLabel}</span>
                    <ArrowLeftIcon className="w-[17px] h-[17px]" />
                  </Link>
                  <Link
                    href={slide.secondaryHref}
                    className="min-h-[44px] px-[18px] rounded-[12px] border border-white/[0.44] bg-white/10 backdrop-blur-[8px] text-white text-[13.4px] font-extrabold inline-flex items-center justify-center transition-all duration-200 hover:-translate-y-[2px] hover:border-white/[0.72] hover:bg-white/20 hover:shadow-[0_9px_20px_rgba(6,29,62,0.16)] active:translate-y-0 active:scale-[0.98]"
                  >
                    {slide.secondaryLabel}
                  </Link>
                </div>
              </div>
            </article>
          )
        })}

        {/* فلش‌های قبلی/بعدی */}
        <button
          type="button"
          onClick={() =>
            setSlideIndex((i) => (i - 1 + slides.length) % slides.length)
          }
          aria-label="بنر قبلی"
          className="absolute z-[5] top-1/2 right-[17px] -translate-y-1/2 w-[42px] h-[42px] rounded-full border border-white/[0.36] bg-[#03193A]/[0.34] backdrop-blur-[8px] shadow-[0_6px_18px_rgba(0,18,49,0.12)] grid place-items-center transition-all duration-200 hover:border-white/70 hover:bg-[#03193A]/[0.66]"
        >
          <ArrowLeftIcon className="w-[20px] h-[20px] -scale-x-100" />
        </button>
        <button
          type="button"
          onClick={() => setSlideIndex((i) => (i + 1) % slides.length)}
          aria-label="بنر بعدی"
          className="absolute z-[5] top-1/2 left-[17px] -translate-y-1/2 w-[42px] h-[42px] rounded-full border border-white/[0.36] bg-[#03193A]/[0.34] backdrop-blur-[8px] shadow-[0_6px_18px_rgba(0,18,49,0.12)] grid place-items-center transition-all duration-200 hover:border-white/70 hover:bg-[#03193A]/[0.66]"
        >
          <ArrowLeftIcon className="w-[20px] h-[20px]" />
        </button>

        {/* نقاط ناوبری */}
        <div
          role="group"
          aria-label="انتخاب بنر"
          className="absolute z-[5] left-1/2 -translate-x-1/2 bottom-[18px] flex items-center gap-[8px]"
        >
          {slides.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`نمایش بنر ${i + 1}`}
              aria-current={i === slideIndex % slides.length ? "true" : undefined}
              onClick={() => setSlideIndex(i)}
              className={`h-[8px] p-0 border-0 rounded-[10px] cursor-pointer transition-[width,background] duration-[250ms] ease-in-out ${
                i === slideIndex % slides.length ? "w-[25px] bg-white" : "w-[8px] bg-white/[0.55]"
              }`}
            />
          ))}
        </div>

        {/* دکمه توقف/پخش */}
        <button
          type="button"
          onClick={() => setUserPaused((p) => !p)}
          aria-label={userPaused ? "شروع حرکت خودکار بنرها" : "توقف حرکت خودکار بنرها"}
          aria-pressed={userPaused}
          className="absolute z-[5] left-[20px] bottom-[12px] w-[34px] h-[34px] rounded-full border border-white/[0.36] bg-[#03193A]/[0.34] backdrop-blur-[8px] shadow-[0_6px_18px_rgba(0,18,49,0.12)] grid place-items-center transition-all duration-200 hover:border-white/70 hover:bg-[#03193A]/[0.66]"
        >
          {userPaused ? (
            <PlayIcon className="w-[15px] h-[15px]" />
          ) : (
            <PauseIcon className="w-[15px] h-[15px]" />
          )}
        </button>
      </section>

      {/* مزایای خرید */}
      <section
        aria-label="مزایای خرید از نورصادق"
        className="grid grid-cols-4 gap-[14px] mt-[24px]"
      >
        {BENEFITS.map((b) => {
          const Icon = b.icon
          return (
            <article
              key={b.title}
              className="min-h-[76px] py-[13px] px-[15px] rounded-[14px] border border-brand-line bg-white flex items-center gap-[12px] transition-all duration-200 hover:-translate-y-[3px] hover:border-[#C8DAF5] hover:shadow-[0_11px_26px_rgba(18,51,96,0.06)]"
            >
              <span className="w-[42px] h-[42px] flex-[0_0_42px] rounded-[12px] bg-brand-soft text-brand-primary grid place-items-center">
                <Icon className="w-[21px] h-[21px]" />
              </span>
              <span className="min-w-0 flex flex-col">
                <strong className="text-[12.3px] font-extrabold text-brand-ink">
                  {b.title}
                </strong>
                <small className="mt-[2px] text-[10.1px] text-[#8B97A8] whitespace-nowrap">
                  {b.sub}
                </small>
              </span>
            </article>
          )
        })}
      </section>

      {/* دسته‌بندی محصولات — دقیقاً ۴ ستونه مطابق گیت‌هاب رضا */}
      {categories.length > 0 && (
        <section id="categories" className="mt-[76px] scroll-mt-[145px]">
          <div className="flex items-end justify-between gap-[20px] mb-[24px]">
            <div>
              <span className="block mb-[4px] text-[11.2px] font-extrabold text-brand-primary">
                خرید آسان، انتخاب کامل
              </span>
              <h2 className="m-0 text-brand-ink text-[25.8px] leading-[1.45] font-black tracking-[-0.3px]">
                دسته‌بندی محصولات
              </h2>
              <p className="mt-[5px] m-0 text-brand-muted text-[12.3px]">
                محصول موردنظرتان را سریع و راحت پیدا کنید.
              </p>
            </div>
            <Link
              href="/products"
              className="inline-flex items-center gap-[7px] pb-[3px] text-brand-primary text-[11.2px] font-extrabold whitespace-nowrap transition-[gap] duration-200 hover:gap-[11px]"
            >
              <span>همه دسته‌ها</span>
              <ArrowLeftIcon className="w-[15px] h-[15px]" />
            </Link>
          </div>
          <div className="grid grid-cols-4 gap-[15px]">
            {categories.slice(0, 8).map((cat) => (
              <Link
                key={cat.id}
                href={`/products?category=${encodeURIComponent(cat.slug)}`}
                className="group relative min-h-[190px] p-[12px] overflow-hidden rounded-[16px] border border-brand-line bg-white transition-all duration-[220ms] hover:-translate-y-[4px] hover:border-[#C8D9F3] hover:shadow-brand"
              >
                <span className="relative block w-full h-[116px] overflow-hidden rounded-[11px] bg-[#F0F5FD]">
                  <Image
                    src={cat.image || "/images/product-storage.jpg"}
                    alt={cat.name}
                    fill
                    sizes="280px"
                    className="object-cover object-center transition-transform duration-300 group-hover:scale-[1.05]"
                  />
                </span>
                <span className="flex flex-col mt-[9px] pr-[2px] pl-[26px]">
                  <strong className="text-brand-ink text-[12.3px] font-extrabold truncate">
                    {cat.name}
                  </strong>
                  <small className="mt-[2px] text-[#96A1B0] text-[10.1px] line-clamp-1">
                    {cat.description || "مشاهده محصولات"}
                  </small>
                </span>
                <span className="absolute left-[11px] bottom-[13px] w-[26px] h-[26px] rounded-full bg-[#F2F6FD] text-brand-primary grid place-items-center transition-colors duration-200 group-hover:bg-brand-primary group-hover:text-white">
                  <ArrowLeftIcon className="w-[14px] h-[14px]" />
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* محصولات شگفت‌انگیز — ۴ ستونه وسط‌چین دقیقاً مطابق styles.css */}
      {deals.length > 0 && (
        <section
          id="amazing-deals"
          className="relative mt-[76px] p-[clamp(16px,2.4vw,25px)] overflow-hidden rounded-[21px] border border-[#EBD59F] shadow-[0_14px_34px_rgba(138,99,24,0.07)] scroll-mt-[145px]"
          style={{
            background:
              "radial-gradient(circle at 5% 0%, rgba(255,255,255,0.92), transparent 32%), linear-gradient(135deg, #FFF9E9 0%, #FFF3D9 48%, #F8FAFD 100%)",
          }}
        >
          <div className="flex items-center justify-between gap-[20px] mb-[24px]">
            <div>
              <span className="block mb-[4px] text-[11.2px] font-extrabold text-[#A87512]">
                فرصت‌های قیمت ویژه
              </span>
              <h2 className="m-0 text-brand-ink text-[25.8px] leading-[1.45] font-black tracking-[-0.3px]">
                محصولات شگفت‌انگیز
              </h2>
              <p className="mt-[5px] m-0 text-brand-muted text-[12.3px]">
                چند انتخاب تخفیف‌دار با قیمت همکاری ثبت‌شده در کاتالوگ.
              </p>
            </div>
            <span className="shrink-0 px-[12px] py-[7px] rounded-[30px] border border-[#BE8F26]/20 bg-white/[0.76] text-[#946513] text-[9.5px] font-extrabold">
              پیشنهادهای ویژه
            </span>
          </div>
          <div
            className="grid gap-[16px] justify-center"
            style={{
              gridTemplateColumns: "repeat(auto-fit, minmax(0, 260px))",
            }}
          >
            {deals.map((p) => (
              <DesktopProductCard key={p.id} product={p} />
            ))}
          </div>
          <p className="mt-[14px] mx-[2px] mb-0 text-[#8B7A59] text-[9px] leading-[1.8]">
            قیمت‌های تخفیف این بخش به‌صورت زنده از کاتالوگ همکاری نورصادق محاسبه می‌شوند.
          </p>
        </section>
      )}

      {/* دو بنر پرومو پایین محصولات شگفت‌انگیز — متصل به PCC و همراه با پترن دایره‌ای گوشه چپ پایین */}
      <section aria-label="پیشنهادهای نورصادق" className="grid grid-cols-2 gap-[17px] mt-[48px]">
        <Link
          href={promo1?.buttonUrl || promo1?.linkUrl || "/products?category=cookware"}
          className="relative isolate min-h-[165px] py-[22px] px-[24px] overflow-hidden rounded-[19px] text-white flex items-center gap-[22px] transition-all duration-200 hover:-translate-y-[3px] hover:shadow-[0_18px_34px_rgba(15,45,90,0.12)]"
          style={{ background: "linear-gradient(112deg, #0E2B59, #0047AB)" }}
        >
          <span className="relative z-[1] w-[108px] h-[108px] flex-[0_0_108px] rounded-full bg-white/[0.13] overflow-hidden">
            <Image
              src={resolveMediaUrl(promo1?.imageUrl, "/images/product-cookware.jpg")}
              alt={promo1?.altText || "ظروف پخت‌وپز"}
              fill
              sizes="108px"
              className="object-cover rounded-full"
            />
          </span>
          <span className="relative z-[2] flex flex-col items-start">
            <small className="text-white/70 text-[11.2px]">
              {promo1?.eyebrow || "آماده‌اید برای آشپزی بهتر؟"}
            </small>
            <strong className="mt-[2px] text-[21.3px] font-black">
              {promo1?.displayTitle || "ظروف پخت‌وپز کاربردی"}
            </strong>
            <span className="inline-flex items-center gap-[6px] mt-[13px] text-white/90 text-[11.2px] font-bold">
              <span>{promo1?.buttonText || "دیدن مجموعه"}</span>
              <ArrowLeftIcon className="w-[15px] h-[15px]" />
            </span>
          </span>
          <svg
            viewBox="0 0 120 120"
            aria-hidden="true"
            className="pointer-events-none absolute -z-[1] -left-[23px] -bottom-[40px] w-[145px] h-[145px] fill-none stroke-white/[0.13] stroke-[1]"
          >
            <circle cx="60" cy="60" r="54" />
            <circle cx="60" cy="60" r="34" />
          </svg>
        </Link>

        <Link
          href={promo2?.buttonUrl || promo2?.linkUrl || "/products?category=storage"}
          className="relative isolate min-h-[165px] py-[22px] px-[24px] overflow-hidden rounded-[19px] border border-[#E8EEF8] text-brand-ink flex items-center gap-[22px] transition-all duration-200 hover:-translate-y-[3px] hover:shadow-[0_18px_34px_rgba(15,45,90,0.12)]"
          style={{ background: "linear-gradient(115deg, #F3F7FF, #E7F0FF)" }}
        >
          <span className="relative z-[1] w-[108px] h-[108px] flex-[0_0_108px] rounded-full bg-brand-primary/[0.07] overflow-hidden">
            <Image
              src={resolveMediaUrl(promo2?.imageUrl, "/images/product-storage.jpg")}
              alt={promo2?.altText || "باکس‌ها و ظروف نگهداری"}
              fill
              sizes="108px"
              className="object-cover rounded-full"
            />
          </span>
          <span className="relative z-[2] flex flex-col items-start">
            <small className="text-[#7C899C] text-[11.2px]">
              {promo2?.eyebrow || "منظم‌تر از همیشه"}
            </small>
            <strong className="mt-[2px] text-[21.3px] font-black">
              {promo2?.displayTitle || "باکس‌ها و ظروف نگهداری"}
            </strong>
            <span className="inline-flex items-center gap-[6px] mt-[13px] text-brand-primary text-[11.2px] font-bold">
              <span>{promo2?.buttonText || "مشاهده محصولات"}</span>
              <ArrowLeftIcon className="w-[15px] h-[15px]" />
            </span>
          </span>
          <svg
            viewBox="0 0 120 120"
            aria-hidden="true"
            className="pointer-events-none absolute -z-[1] -left-[23px] -bottom-[40px] w-[145px] h-[145px] fill-none stroke-[#0047AB]/[0.10] stroke-[1]"
          >
            <circle cx="60" cy="60" r="54" />
            <circle cx="60" cy="60" r="34" />
          </svg>
        </Link>
      </section>

      {/* پرفروش‌ترین‌ها */}
      <section id="best-sellers" className="mt-[76px] scroll-mt-[145px]">
        <div className="flex items-end justify-between gap-[20px] mb-[24px]">
          <div>
            <span className="block mb-[4px] text-[11.2px] font-extrabold text-brand-primary">
              محبوبِ همکاران
            </span>
            <h2 className="m-0 text-brand-ink text-[25.8px] leading-[1.45] font-black tracking-[-0.3px]">
              پرفروش‌ترین‌ها
            </h2>
            <p className="mt-[5px] m-0 text-brand-muted text-[12.3px]">
              پیشنهادهای پرفروش با قیمت ویژه خرید عمده.
            </p>
          </div>
          <Link
            href="/products?sort=popular"
            className="inline-flex items-center gap-[7px] pb-[3px] text-brand-primary text-[11.2px] font-extrabold whitespace-nowrap transition-[gap] duration-200 hover:gap-[11px]"
          >
            <span>مشاهده همه محصولات</span>
            <ArrowLeftIcon className="w-[15px] h-[15px]" />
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
          <div className="grid grid-cols-4 gap-[16px]">
            {[0, 1, 2, 3].map((idx) => (
              <div
                key={idx}
                className="h-[420px] rounded-[16px] border border-brand-line bg-brand-pale/60 animate-pulse"
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-4 gap-[16px] auto-rows-fr">
            {featured.map((p) => (
              <DesktopProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </section>

      {/* منتخب نورصادق */}
      {moreProducts.length > 0 && (
        <section id="cookware" className="mt-[76px] scroll-mt-[145px]">
          <div className="flex items-end justify-between gap-[20px] mb-[24px]">
            <div>
              <span className="block mb-[4px] text-[11.2px] font-extrabold text-brand-primary">
                برای خانه‌ای گرم‌تر
              </span>
              <h2 className="m-0 text-brand-ink text-[25.8px] leading-[1.45] font-black tracking-[-0.3px]">
                منتخب نورصادق؛ سرویس قابلمه و ظروف پخت
              </h2>
              <p className="mt-[5px] m-0 text-brand-muted text-[12.3px]">
                محصولات خوش‌ساخت و کاربردی برای آشپزی هر روز.
              </p>
            </div>
            <Link
              href="/products?category=cookware"
              className="inline-flex items-center gap-[7px] pb-[3px] text-brand-primary text-[11.2px] font-extrabold whitespace-nowrap transition-[gap] duration-200 hover:gap-[11px]"
            >
              <span>دیدن مجموعه</span>
              <ArrowLeftIcon className="w-[15px] h-[15px]" />
            </Link>
          </div>
          <div className="grid grid-cols-4 gap-[16px] auto-rows-fr">
            {moreProducts.map((p) => (
              <DesktopProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* برندهای همکار */}
      <section className="mt-[72px]">
        <div className="flex items-center justify-between gap-[20px] mb-[18px]">
          <div>
            <span className="block mb-[4px] text-[11.2px] font-extrabold text-brand-primary">
              همراهان تجاری ما
            </span>
            <h2 className="m-0 text-brand-ink text-[22.4px] leading-[1.45] font-black tracking-[-0.3px]">
              برندهای معتبر همکار ما
            </h2>
          </div>
          <span className="text-[11.2px] text-[#98A4B4]">
            با افتخار، عرضه‌کننده برندهای منتخب
          </span>
        </div>
        <div className="grid grid-cols-6 gap-[12px]">
          {PARTNERS.map((b) => (
            <div
              key={b.name}
              className="min-h-[75px] rounded-[13px] border border-[#EDF0F5] bg-white flex items-center justify-center gap-[5px] text-[#718099] transition-all duration-200 hover:text-brand-primary hover:border-[#C9D9F2] hover:-translate-y-[2px]"
            >
              <b className="text-[17.9px] font-black tracking-[-0.5px]">{b.name}</b>
              <small className="text-[9px] text-[#A2ADBC] font-bold">{b.sub}</small>
            </div>
          ))}
        </div>
      </section>

      {/* آمار */}
      <section aria-label="آمار نورصادق" className="grid grid-cols-4 mt-[40px] pt-[8px] pb-[3px]">
        {[
          { num: "۱۲", plus: true, label: "سال تجربه در پخش" },
          { num: "۱۲۰۰", plus: true, label: "محصول متنوع" },
          { num: "۵۰۰", plus: true, label: "همکار و مشتری وفادار" },
          { num: "۳۱", plus: false, label: "استان تحت پوشش" },
        ].map((s, idx) => (
          <div
            key={s.label}
            className="relative min-h-[85px] flex flex-col items-center justify-center text-center"
          >
            {idx > 0 && (
              <span
                aria-hidden="true"
                className="absolute top-[19px] right-0 h-[48px] border-r border-dashed border-[#DDE4EF]"
              />
            )}
            <strong className="text-brand-primary text-[29.1px] leading-[1.25] font-black tracking-[-0.7px]">
              {s.num}
              {s.plus && (
                <span className="mr-[2px] text-[#3B78C9] text-[21.3px]">+</span>
              )}
            </strong>
            <small className="mt-[4px] text-[#8A97A9] text-[11.2px]">{s.label}</small>
          </div>
        ))}
      </section>

      {/* وبلاگ — همراه با دایره‌های تزئینی و ستاره ✳ */}
      <section id="blog" className="mt-[61px] scroll-mt-[145px]">
        <div className="flex items-end justify-between gap-[20px] mb-[24px]">
          <div>
            <span className="block mb-[4px] text-[11.2px] font-extrabold text-brand-primary">
              ایده، تجربه، انتخاب بهتر
            </span>
            <h2 className="m-0 text-brand-ink text-[25.8px] leading-[1.45] font-black tracking-[-0.3px]">
              از وبلاگ نورصادق
            </h2>
            <p className="mt-[5px] m-0 text-brand-muted text-[12.3px]">
              نکته‌هایی کوتاه و مفید برای خرید و استفاده بهتر.
            </p>
          </div>
          <Link
            href="/blog"
            className="inline-flex items-center gap-[7px] pb-[3px] text-brand-primary text-[11.2px] font-extrabold whitespace-nowrap transition-[gap] duration-200 hover:gap-[11px]"
          >
            <span>همه مقاله‌ها</span>
            <ArrowLeftIcon className="w-[15px] h-[15px]" />
          </Link>
        </div>
        <div className="grid grid-cols-3 gap-[17px]">
          {displayBlog.map((post, idx) => (
            <article
              key={post.slug}
              className="overflow-hidden rounded-[16px] border border-brand-line bg-white transition-all duration-[220ms] hover:-translate-y-[4px] hover:shadow-brand"
            >
              <Link
                href={`/blog/${encodeURIComponent(post.slug)}`}
                className="relative grid place-items-center min-h-[174px] overflow-hidden"
                style={{ background: BLOG_VISUAL_BG[idx % BLOG_VISUAL_BG.length] }}
              >
                <Image
                  src={post.image}
                  alt={post.title}
                  fill
                  sizes="400px"
                  className="object-cover object-center z-0"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute z-[1] w-[192px] h-[192px] -top-[88px] -left-[23px] rounded-full border border-[#0047AB]/10"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute z-[1] w-[142px] h-[142px] -right-[34px] -bottom-[92px] rounded-full border border-[#0047AB]/10"
                />
                <span className="absolute z-[2] top-[13px] right-[13px] py-[4px] px-[9px] rounded-[20px] border border-white/75 bg-white/[0.76] text-brand-primary text-[9px] font-extrabold">
                  {post.category}
                </span>
                <span
                  aria-hidden="true"
                  className="absolute z-[2] left-[26px] bottom-[22px] text-[#0047AB]/40 text-[24.6px] leading-none"
                >
                  ✳
                </span>
              </Link>
              <div className="pt-[13px] px-[15px] pb-[15px]">
                <div className="flex justify-between gap-[8px] text-[9px] text-[#95A0B0]">
                  <span className="text-brand-primary font-extrabold">{post.category}</span>
                  <span>{post.readTime}</span>
                </div>
                <h3 className="mt-[8px] mb-[3px] text-brand-ink text-[13.4px] font-extrabold leading-[1.8]">
                  <Link href={`/blog/${encodeURIComponent(post.slug)}`}>{post.title}</Link>
                </h3>
                <p className="m-0 text-[#8895A7] text-[10.1px] line-clamp-2">{post.excerpt}</p>
                <Link
                  href={`/blog/${encodeURIComponent(post.slug)}`}
                  className="inline-flex items-center gap-[5px] mt-[11px] text-brand-primary text-[10.1px] font-extrabold"
                >
                  <span>ادامه مطلب</span>
                  <ArrowLeftIcon className="w-[14px] h-[14px]" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* کال‌تو‌اکشن «همین امروز همکار ما شوید» — دقیقاً مطابق .newsletter گیت‌هاب رضا + فرم شماره موبایل متصل به PCC */}
      <section
        aria-labelledby="newsletter-title"
        className="relative isolate mt-[56px] mb-[48px] py-[30px] px-[35px] overflow-hidden grid grid-cols-[1fr_minmax(350px,0.9fr)] items-center gap-[30px] rounded-[20px] text-white"
        style={{ background: "linear-gradient(105deg, #0E2B59, #0047AB)" }}
      >
        {/* پترن دایره‌ای پس‌زمینه (::before) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -z-[1] right-[38%] -top-[116px] w-[280px] h-[280px] rounded-full border border-white/10 shadow-[0_0_0_20px_rgba(255,255,255,0.025),0_0_0_40px_rgba(255,255,255,0.02)]"
        />

        {/* پترن ۳ میله‌ای گوشه چپ پایین (.newsletter__ornament) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -z-[1] left-[10px] bottom-[10px] flex items-end gap-[6px] opacity-[0.15] -rotate-[17deg]"
        >
          <span className="block w-[11px] h-[53px] border border-white rounded-[8px]" />
          <span className="block w-[11px] h-[72px] border border-white rounded-[8px]" />
          <span className="block w-[11px] h-[41px] border border-white rounded-[8px]" />
        </div>

        <div className="relative z-[1]">
          <span className="text-[#BFD8FA] text-[12.3px] font-semibold">
            از تخفیف‌ها جا نمانید
          </span>
          <h2 id="newsletter-title" className="mt-[2px] mb-[3px] text-[24.6px] font-black">
            همین امروز همکار ما شوید
          </h2>
          <p className="m-0 text-white/70 text-[11.2px]">
            برای دریافت قیمت همکاری و پیشنهادهای ویژه، اطلاعات تماس خود را ثبت کنید.
          </p>
        </div>

        <form onSubmit={handleCtaSubmit} className="relative z-[1]">
          <label
            htmlFor="newsletterPhone"
            className="block mb-[5px] text-[#E4EDFB] text-[10.1px] font-bold"
          >
            شماره موبایل
          </label>
          <div className="flex gap-[7px]">
            <input
              id="newsletterPhone"
              type="tel"
              dir="ltr"
              inputMode="tel"
              value={ctaPhone}
              onChange={(e) => setCtaPhone(e.target.value)}
              placeholder="مثلاً ۰۹۱۲۱۲۳۴۵۶۷"
              required
              aria-label="شماره موبایل شما"
              className="w-full min-w-0 min-h-[43px] px-[13px] rounded-[10px] border border-white/[0.32] bg-white/10 text-white text-[11.2px] text-right placeholder:text-white/[0.55] outline-none focus:border-white/80 focus:shadow-[0_0_0_3px_rgba(255,255,255,0.1)]"
            />
            <button
              type="submit"
              disabled={ctaBusy}
              className="min-h-[43px] flex-[0_0_auto] px-[15px] rounded-[12px] border border-white/[0.82] bg-white text-brand-primary text-[13.4px] font-extrabold shadow-[0_7px_18px_rgba(4,24,56,0.14)] inline-flex items-center justify-center gap-[8px] transition-all duration-200 hover:-translate-y-[2px] hover:bg-[#F2F7FF] hover:text-[#003982] disabled:opacity-60"
            >
              <span>{ctaBusy ? "در حال ثبت..." : "ثبت درخواست"}</span>
              <ArrowLeftIcon className="w-[17px] h-[17px]" />
            </button>
          </div>
          {ctaError ? (
            <small role="alert" className="block mt-[5px] text-rose-200 text-[10px] font-bold">
              {ctaError}
            </small>
          ) : ctaSuccess ? (
            <small role="status" className="block mt-[5px] text-emerald-200 text-[10px] font-bold">
              {ctaSuccess}
            </small>
          ) : (
            <small className="block mt-[5px] text-white/[0.55] text-[9px]">
              با ثبت شماره، همکاران ما با شما تماس می‌گیرند.
            </small>
          )}
        </form>
      </section>
    </div>
  )
}
