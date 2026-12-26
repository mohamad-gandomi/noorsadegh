"use client"

import React, { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { ArrowLeft, Handshake } from "lucide-react"
import { useCatalog } from "@/context/CatalogContext"
import { MobileProductCard } from "@/components/product/MobileProductCard"
import { fetchBannerPlacement, resolveMediaUrl, type PccBannerItem } from "@/lib/pcc/banners"
import { formatPrice } from "@/lib/utils"

/**
 * صفحه اصلی موبایل — طراحی اپ‌محور برگرفته از الگوی Mini Bottle با رنگ‌های نورصادق (#0047AB)
 */
export function MobileHome() {
  const { products, categories, status, refresh } = useCatalog()
  const [selectedCat, setSelectedCat] = useState<string>("all")
  const [heroBanner, setHeroBanner] = useState<PccBannerItem | null>(null)

  useEffect(() => {
    fetchBannerPlacement("mobile-hero").then((res) => {
      if (res?.items?.[0]) setHeroBanner(res.items[0])
    })
  }, [])

  const filtered = useMemo(() => {
    if (selectedCat === "all") return products
    return products.filter((p) => p.categorySlug === selectedCat)
  }, [products, selectedCat])

  const deals = useMemo(
    () => products.filter((p) => Boolean(p.discountPercent)),
    [products]
  )

  return (
    <div className="max-w-app mx-auto px-3.5 pt-3 space-y-4">
      {/* بنر پرومو فشرده موبایل — متصل به بنرهای PCC */}
      <Link
        href={heroBanner?.buttonUrl || heroBanner?.linkUrl || "/products"}
        className="relative block h-[148px] rounded-[18px] overflow-hidden bg-gradient-to-l from-brand-deep via-brand-primary to-brand-mid text-white shadow-brand"
      >
        <Image
          src={resolveMediaUrl(heroBanner?.mobileImageUrl || heroBanner?.imageUrl, "/images/hero-products.jpg")}
          alt={heroBanner?.altText || "تولید و پخش لوازم ریز آشپزخانه نورصادق"}
          fill
          sizes="480px"
          priority
          className="object-cover"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(270deg, rgba(9,29,62,0.94) 0%, rgba(0,71,171,0.78) 58%, rgba(0,71,171,0.22) 100%)",
          }}
        />
        <div className="relative z-10 h-full p-4 flex flex-col justify-between">
          <div>
            <span className="inline-block px-2 py-0.5 rounded-full bg-white/15 text-[9.5px] font-bold mb-1.5">
              {heroBanner?.eyebrow || "تأمین مستقیم پخش"}
            </span>
            <h1 className="text-[19px] font-black leading-snug whitespace-pre-line">
              {heroBanner?.displayTitle || "لوازم ریز آشپزخانه\nبا قیمت همکاری"}
            </h1>
          </div>
          <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-white">
            {heroBanner?.buttonText || "مشاهده محصولات"} <ArrowLeft className="w-3.5 h-3.5" />
          </span>
        </div>
      </Link>

      {/* گرید دسته‌بندی‌های مربعی (الگوی Mini Bottle) */}
      <section>
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-[13.5px] font-extrabold text-brand-ink">دسته‌بندی‌ها</h2>
          <Link href="/products" className="text-[11px] font-bold text-brand-primary">
            همه
          </Link>
        </div>
        <div className="grid grid-cols-4 gap-2">
          <button
            type="button"
            onClick={() => setSelectedCat("all")}
            className="flex flex-col items-center"
          >
            <div
              className={`w-full aspect-square rounded-[15px] grid place-items-center text-[11px] font-black transition-all ${
                selectedCat === "all"
                  ? "bg-brand-primary text-white ring-2 ring-brand-primary/30"
                  : "bg-brand-soft text-brand-primary border border-brand-line"
              }`}
            >
              همه
            </div>
            <span className="text-[10.5px] mt-1 font-bold text-brand-ink">همه کالاها</span>
          </button>

          {categories.slice(0, 6).map((cat) => {
            const active = selectedCat === cat.slug
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCat(cat.slug)}
                className="flex flex-col items-center"
              >
                <div
                  className={`relative w-full aspect-square rounded-[15px] overflow-hidden transition-all ${
                    active
                      ? "ring-2 ring-brand-primary border-2 border-brand-primary"
                      : "border border-brand-line"
                  }`}
                >
                  <Image
                    src={cat.image || "/images/product-storage.jpg"}
                    alt={cat.name}
                    fill
                    sizes="100px"
                    className="object-cover"
                  />
                </div>
                <span
                  className={`text-[10.5px] mt-1 text-center leading-tight line-clamp-1 ${
                    active ? "font-extrabold text-brand-primary" : "font-semibold text-brand-ink"
                  }`}
                >
                  {cat.name}
                </span>
              </button>
            )
          })}

          <Link href="/contact#partner-inquiry" className="flex flex-col items-center">
            <div className="w-full aspect-square rounded-[15px] bg-brand-pale border border-brand-primary/30 text-brand-primary grid place-items-center">
              <Handshake className="w-6 h-6" />
            </div>
            <span className="text-[10.5px] mt-1 font-extrabold text-brand-primary">همکاری</span>
          </Link>
        </div>
      </section>

      {/* کاروسل افقی تخفیف‌ها */}
      {deals.length > 0 && (
        <section className="space-y-2">
          <div className="flex items-center justify-between">
            <h2 className="text-[13.5px] font-extrabold text-brand-ink">پیشنهادهای شگفت‌انگیز</h2>
            <span className="text-[10px] font-bold text-brand-deal">تخفیف همکاری</span>
          </div>
          <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-1">
            {deals.map((p) => (
              <Link
                key={p.id}
                href={`/products/${encodeURIComponent(p.slug)}`}
                className="w-[144px] shrink-0 rounded-2xl border border-brand-line bg-white p-2 flex flex-col gap-1.5"
              >
                <div className="relative w-full aspect-square rounded-xl overflow-hidden bg-brand-pale">
                  <Image src={p.image} alt={p.title} fill sizes="140px" className="object-cover" />
                  <span className="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded-full bg-brand-deal text-white text-[9px] font-black">
                    {p.discountPercent?.toLocaleString("fa-IR")}٪
                  </span>
                </div>
                <p className="text-[11px] font-extrabold text-brand-ink line-clamp-2 min-h-[30px] leading-snug">{p.title}</p>
                <div className="mt-auto">
                  <del className="text-[9.5px] text-brand-muted block tabular-nums">
                    {formatPrice(p.basePrice)}
                  </del>
                  <strong className="text-[12px] font-black text-brand-deal-dark tabular-nums">
                    {formatPrice(p.salePrice ?? p.basePrice)}{" "}
                    <small className="text-[9px] font-medium text-brand-muted">تومان</small>
                  </strong>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* فهرست محصولات موبایل */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h2 className="text-[13.5px] font-extrabold text-brand-ink">
            {selectedCat === "all"
              ? "جدیدترین و پرفروش‌ترین‌ها"
              : categories.find((c) => c.slug === selectedCat)?.name || "محصولات"}
          </h2>
          <span className="text-[10.5px] text-brand-muted tabular-nums">
            {filtered.length.toLocaleString("fa-IR")} کالا
          </span>
        </div>

        {status === "error" ? (
          <div className="p-5 rounded-2xl border border-dashed border-rose-200 bg-rose-50/50 text-center space-y-2.5">
            <p className="text-xs font-bold text-rose-700">
              دریافت اطلاعات محصولات انجام نشد.
            </p>
            <button
              type="button"
              onClick={() => void refresh()}
              className="h-8 px-4 rounded-lg bg-brand-primary text-white text-[11px] font-extrabold"
            >
              تلاش مجدد
            </button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-6 rounded-2xl border border-dashed border-brand-line bg-brand-pale text-center text-xs text-brand-muted">
            {status === "loading" ? "در حال دریافت محصولات..." : "در این دسته‌بندی محصولی ثبت نشده."}
          </div>
        ) : (
          <div className="space-y-2.5">
            {filtered.map((p) => (
              <MobileProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
