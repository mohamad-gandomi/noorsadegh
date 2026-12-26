"use client"

import React, { Suspense, useEffect, useMemo, useRef, useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { useParams, useRouter, useSearchParams } from "next/navigation"
import {
  ArrowRight,
  Check,
  Minus,
  Plus,
  QrCode,
  ShieldCheck,
  ShoppingCart,
  Truck,
} from "lucide-react"
import { toast } from "sonner"
import type { ProductVariant } from "@/types/store"
import { useCatalog } from "@/context/CatalogContext"
import { useCart } from "@/context/CartContext"
import { formatPrice } from "@/lib/utils"

function ProductDetailContent() {
  const params = useParams()
  const router = useRouter()
  const searchParams = useSearchParams()
  const slug = decodeURIComponent(String(params?.id || ""))
  const autoAdd = searchParams.get("autoAdd") === "1"

  const { products, status } = useCatalog()
  const { addItem } = useCart()

  const product = useMemo(
    () =>
      products.find(
        (p) =>
          p.slug === slug ||
          p.id === slug ||
          p.sku.toLowerCase() === slug.toLowerCase() ||
          p.pccId === slug ||
          (slug.length >= 6 && p.pccId?.startsWith(slug))
      ) || null,
    [products, slug]
  )

  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null)
  const [activeImage, setActiveImage] = useState(0)
  const [qty, setQty] = useState(1)
  const [added, setAdded] = useState(false)
  const autoAddedRef = useRef(false)

  useEffect(() => {
    if (!product) return
    setSelectedVariant(product.variants[0] || null)
    setActiveImage(0)
  }, [product])

  // تصمیم قطعی ۵ دی ۱۴۰۵: اسکن QR محصول (حتی دارای تنوع) فوراً تنوع پیش‌فرض را دقیقاً یک‌بار به سبد اضافه کند
  useEffect(() => {
    if (!autoAdd || !product || autoAddedRef.current) return
    autoAddedRef.current = true
    const defaultVariant = product.variants[0]
    addItem(product, 1, defaultVariant)
    toast.success(`${product.title} به سبد خرید اضافه شد`)
    router.replace(`/products/${encodeURIComponent(product.slug)}`, { scroll: false })
  }, [autoAdd, product, addItem, router])

  if (status === "loading" && !product) {
    return (
      <div className="max-w-site mx-auto px-4 py-16 text-center text-xs text-brand-muted">
        در حال بارگذاری جزئیات محصول...
      </div>
    )
  }

  if (!product) {
    return (
      <div className="max-w-site mx-auto px-4 py-16 text-center space-y-3">
        <h1 className="text-lg font-black text-brand-ink">محصول موردنظر پیدا نشد</h1>
        <Link
          href="/products"
          className="inline-flex h-10 px-5 items-center rounded-xl bg-brand-primary text-white text-xs font-bold"
        >
          بازگشت به فروشگاه
        </Link>
      </div>
    )
  }

  const unitPrice = selectedVariant?.price ?? product.salePrice ?? product.basePrice
  const gallery = product.gallery.length > 0 ? product.gallery : [product.image]

  const handleAdd = () => {
    addItem(product, qty, selectedVariant || undefined)
    setAdded(true)
    setTimeout(() => setAdded(false), 1800)
  }

  const handleCopyQrLink = () => {
    const code = product.pccId ? product.pccId.slice(0, 8) : product.sku
    const qrUrl = `${window.location.origin}/p/${encodeURIComponent(code)}`
    navigator.clipboard?.writeText(qrUrl)
    toast.success("لینک کوتاه QR برای افزودن فوری به سبد کپی شد")
  }

  return (
    <div className="max-w-site mx-auto px-3.5 lg:px-6 pt-4 lg:pt-8 space-y-6">
      <Link
        href="/products"
        className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-muted hover:text-brand-primary"
      >
        <ArrowRight className="w-4 h-4" />
        <span>بازگشت به فروشگاه</span>
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] gap-6 lg:gap-10">
        {/* گالری تصویر */}
        <div className="space-y-3">
          <div className="relative aspect-square rounded-[20px] overflow-hidden border border-brand-line bg-brand-pale">
            <Image
              src={gallery[activeImage] || product.image}
              alt={product.title}
              fill
              sizes="(max-width: 1024px) 100vw, 520px"
              priority
              className="object-cover"
            />
            {product.discountPercent && (
              <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-brand-deal text-white text-xs font-black">
                {product.discountPercent.toLocaleString("fa-IR")}٪ تخفیف
              </span>
            )}
          </div>
          {gallery.length > 1 && (
            <div className="flex gap-2 overflow-x-auto no-scrollbar">
              {gallery.map((img, i) => (
                <button
                  key={img}
                  type="button"
                  onClick={() => setActiveImage(i)}
                  className={`relative w-16 h-16 rounded-xl overflow-hidden shrink-0 border-2 ${
                    i === activeImage ? "border-brand-primary" : "border-brand-line"
                  }`}
                >
                  <Image src={img} alt="" fill sizes="64px" className="object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* اطلاعات و افزودن به سبد */}
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2 text-xs text-brand-muted">
            <span className="px-2.5 py-1 rounded-lg bg-brand-soft text-brand-primary font-bold">
              {product.categoryLabel}
            </span>
            <span>کد کالا: {product.sku}</span>
          </div>

          <h1 className="text-[22px] lg:text-[28px] font-black text-brand-ink leading-snug">
            {product.title}
          </h1>

          {product.subtitle && <p className="text-sm text-brand-muted">{product.subtitle}</p>}

          {/* انتخاب تنوع */}
          {product.variants.length > 0 && (
            <div className="space-y-2 pt-2">
              <span className="text-xs font-extrabold text-brand-ink block">
                انتخاب تنوع (پیش‌فرض: {product.variants[0].name}):
              </span>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((variant) => {
                  const active = selectedVariant?.id === variant.id
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => setSelectedVariant(variant)}
                      className={`px-3 py-2 rounded-xl border text-xs font-bold transition-all ${
                        active
                          ? "border-brand-primary bg-brand-soft text-brand-primary"
                          : "border-brand-line bg-white text-brand-ink hover:border-brand-primary/50"
                      }`}
                    >
                      {variant.name}
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          {/* قیمت */}
          <div className="p-4 rounded-2xl border border-brand-line bg-brand-pale flex items-center justify-between">
            <div>
              <span className="text-xs text-brand-muted block">قیمت همکاری (واحد)</span>
              {product.salePrice && !selectedVariant && (
                <del className="text-xs text-brand-muted tabular-nums">
                  {formatPrice(product.basePrice)} تومان
                </del>
              )}
            </div>
            <strong className="text-[24px] font-black text-brand-primary tabular-nums">
              {formatPrice(unitPrice)}{" "}
              <small className="text-xs font-semibold text-brand-muted">تومان</small>
            </strong>
          </div>

          {/* تعداد و دکمه افزودن */}
          <div className="flex items-center gap-3">
            <div className="h-12 px-2 rounded-xl border border-brand-line bg-white flex items-center gap-3">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="w-8 h-8 rounded-lg bg-brand-pale text-brand-ink grid place-items-center"
              >
                <Minus className="w-4 h-4" />
              </button>
              <input
                type="number"
                value={qty}
                onChange={(e) => setQty(Math.max(1, parseInt(e.target.value, 10) || 1))}
                className="w-12 text-center text-sm font-black outline-none tabular-nums"
              />
              <button
                type="button"
                onClick={() => setQty((q) => q + 1)}
                className="w-8 h-8 rounded-lg bg-brand-pale text-brand-ink grid place-items-center"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              disabled={!product.inStock}
              onClick={handleAdd}
              className={`flex-1 h-12 rounded-xl text-white text-sm font-extrabold flex items-center justify-center gap-2 transition-all disabled:opacity-50 ${
                added ? "bg-brand-dark" : "bg-brand-primary hover:bg-brand-primary-hover shadow-brand-btn"
              }`}
            >
              {added ? (
                <>
                  <Check className="w-5 h-5" />
                  <span>به سبد خرید افزوده شد</span>
                </>
              ) : (
                <>
                  <ShoppingCart className="w-5 h-5" />
                  <span>{product.inStock ? "افزودن به سبد خرید" : "ناموجود"}</span>
                </>
              )}
            </button>
          </div>

          {/* لینک QR محصول */}
          <button
            type="button"
            onClick={handleCopyQrLink}
            className="w-full h-10 rounded-xl border border-brand-line bg-white hover:bg-brand-pale text-brand-primary text-xs font-bold flex items-center justify-center gap-2 transition-colors"
          >
            <QrCode className="w-4 h-4" />
            <span>کپی لینک کوتاه QR (باز شدن صفحه و افزودن خودکار به سبد)</span>
          </button>

          <div className="grid grid-cols-2 gap-2.5 text-[11px] text-brand-muted">
            <div className="p-3 rounded-xl border border-brand-line flex items-center gap-2">
              <Truck className="w-4 h-4 text-brand-primary shrink-0" />
              <span>ارسال به سراسر کشور</span>
            </div>
            <div className="p-3 rounded-xl border border-brand-line flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-brand-primary shrink-0" />
              <span>تضمین اصالت و سلامت</span>
            </div>
          </div>

          {product.description && (
            <div className="pt-3 border-t border-brand-line">
              <h2 className="text-sm font-extrabold text-brand-ink mb-2">توضیحات محصول</h2>
              <p className="text-xs lg:text-sm leading-8 text-[#4D5D75] whitespace-pre-line">
                {product.description}
              </p>
            </div>
          )}

          {product.specs.length > 0 && (
            <div className="pt-3 border-t border-brand-line">
              <h2 className="text-sm font-extrabold text-brand-ink mb-2">مشخصات فنی</h2>
              <div className="rounded-xl border border-brand-line overflow-hidden">
                {product.specs.map((spec, idx) => (
                  <div
                    key={spec.label}
                    className={`grid grid-cols-2 text-xs p-2.5 ${
                      idx % 2 === 0 ? "bg-brand-pale/60" : "bg-white"
                    }`}
                  >
                    <span className="text-brand-muted font-semibold">{spec.label}</span>
                    <span className="text-brand-ink font-bold">{spec.value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default function ProductDetailPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center text-xs">در حال بارگذاری...</div>}>
      <ProductDetailContent />
    </Suspense>
  )
}
