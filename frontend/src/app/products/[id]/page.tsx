"use client"

import React, { Suspense, useEffect, useMemo, useRef, useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { useParams, useRouter, useSearchParams } from "next/navigation"
import { Check, QrCode } from "lucide-react"
import {
  ArrowLeftIcon,
  CartIcon,
  HeartIcon,
  MinusIcon,
  PlusIcon,
  SearchIcon,
  ShieldIcon,
  TruckIcon,
  UserIcon,
} from "@/components/common/BrandIcons"
import { toast } from "sonner"
import type { ProductVariant } from "@/types/store"
import { useCatalog } from "@/context/CatalogContext"
import { useCart } from "@/context/CartContext"
import { Breadcrumb } from "@/components/common/Breadcrumb"
import { DesktopProductCard } from "@/components/product/DesktopProductCard"
import { MobileProductCard } from "@/components/product/MobileProductCard"
import {
  fetchEntityComments,
  submitEntityComment,
  type PublicComment,
} from "@/lib/pcc/comments"
import { formatPrice } from "@/lib/utils"

function ProductDetailContent() {
  const params = useParams()
  const router = useRouter()
  const searchParams = useSearchParams()
  const slug = decodeURIComponent(String(params?.id || ""))
  const autoAdd = searchParams.get("autoAdd") === "1"

  const { products, status } = useCatalog()
  const { addItem, favorites, toggleFavorite } = useCart()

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

  // نظرات واقعی از PCC
  const [comments, setComments] = useState<PublicComment[]>([])
  const [commentName, setCommentName] = useState("")
  const [commentRating, setCommentRating] = useState(5)
  const [commentBody, setCommentBody] = useState("")
  const [commentBusy, setCommentBusy] = useState(false)
  const [commentStatus, setCommentStatus] = useState("")

  useEffect(() => {
    if (!product) return
    setSelectedVariant(product.variants[0] || null)
    setActiveImage(0)
  }, [product])

  useEffect(() => {
    if (!product?.pccId) return
    fetchEntityComments("product", product.pccId)
      .then((res) => setComments(res.items || []))
      .catch(() => setComments([]))
  }, [product?.pccId])

  // تصمیم قطعی ۵ دی ۱۴۰۵: اسکن QR محصول (حتی دارای تنوع) فوراً تنوع پیش‌فرض را دقیقاً یک‌بار به سبد اضافه کند
  useEffect(() => {
    if (!autoAdd || !product || autoAddedRef.current) return
    autoAddedRef.current = true
    const defaultVariant = product.variants[0]
    addItem(product, 1, defaultVariant)
    toast.success(`${product.title} به سبد خرید اضافه شد`)
    router.replace(`/products/${encodeURIComponent(product.slug)}`, { scroll: false })
  }, [autoAdd, product, addItem, router])

  const related = useMemo(() => {
    if (!product) return []
    const sameCat = products.filter(
      (p) => p.id !== product.id && p.categorySlug === product.categorySlug
    )
    const others = products.filter(
      (p) => p.id !== product.id && p.categorySlug !== product.categorySlug
    )
    return [...sameCat, ...others].slice(0, 4)
  }, [products, product])

  if (status === "loading" && !product) {
    return (
      <div className="max-w-site mx-auto px-4 py-16 text-center text-xs text-brand-muted">
        در حال بارگذاری جزئیات محصول...
      </div>
    )
  }

  if (!product) {
    return (
      <div className="max-w-site mx-auto px-4 py-10">
        <div className="min-h-[320px] p-8 rounded-[18px] border border-dashed border-[#C7D8F1] bg-brand-pale flex flex-col items-center justify-center gap-3 text-center">
          <span className="w-14 h-14 rounded-2xl bg-[#E4EEFC] text-brand-primary grid place-items-center">
            <SearchIcon className="w-7 h-7" />
          </span>
          <h1 className="text-[22px] font-black text-brand-ink">محصول پیدا نشد</h1>
          <p className="text-xs text-[#718096]">
            لینک محصول معتبر نیست یا این کالا در کاتالوگ فعلی وجود ندارد.
          </p>
          <Link
            href="/products"
            className="mt-1 h-10 px-5 rounded-xl bg-brand-primary text-white text-xs font-extrabold inline-flex items-center gap-1.5"
          >
            <span>رفتن به فروشگاه</span>
            <ArrowLeftIcon className="w-4 h-4" />
          </Link>
        </div>
      </div>
    )
  }

  const unitPrice = selectedVariant?.price ?? product.salePrice ?? product.basePrice
  const gallery = product.gallery.length > 0 ? product.gallery : [product.image]
  const isFav = favorites.includes(product.id)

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

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!product.pccId) return
    if (commentBody.trim().length < 10) {
      setCommentStatus("متن دیدگاه باید حداقل ۱۰ کاراکتر باشد.")
      return
    }
    setCommentBusy(true)
    setCommentStatus("")
    try {
      await submitEntityComment({
        entityType: "product",
        entityId: product.pccId,
        authorName: commentName,
        body: commentBody,
        rating: commentRating,
      })
      setCommentName("")
      setCommentBody("")
      setCommentStatus("دیدگاه شما ثبت شد و پس از تأیید مدیر نمایش داده می‌شود.")
    } catch (err) {
      setCommentStatus(err instanceof Error ? err.message : "ثبت دیدگاه ناموفق بود.")
    } finally {
      setCommentBusy(false)
    }
  }

  return (
    <div className="max-w-site mx-auto px-3.5 lg:px-6 pt-5 lg:pt-7 pb-12 space-y-6">
      <Breadcrumb
        items={[
          { label: "خانه", href: "/" },
          { label: "فروشگاه", href: "/products" },
          {
            label: product.categoryLabel,
            href: `/products?category=${encodeURIComponent(product.categorySlug)}`,
          },
          { label: product.title },
        ]}
      />

      {/* چیدمان دو ستونه مطابق product-detail.html */}
      <section className="grid grid-cols-1 lg:grid-cols-[minmax(0,0.98fr)_minmax(0,1.02fr)] items-start gap-5 lg:gap-8">
        {/* گالری */}
        <div className="min-w-0">
          <div className="relative aspect-square overflow-hidden rounded-[20px] border border-[#E1E9F5] bg-gradient-to-br from-white via-[#F7FAFE] to-[#EAF1FB] shadow-[0_16px_40px_rgba(17,48,91,0.08)]">
            {product.discountPercent ? (
              <span className="absolute z-10 top-4 right-4 px-3 py-1 rounded-full bg-brand-deal text-white text-[11px] font-black shadow-sm">
                {product.discountPercent.toLocaleString("fa-IR")}٪ تخفیف
              </span>
            ) : (
              <span className="absolute z-10 top-4 right-4 px-3 py-1 rounded-full border border-[#D6E4F7] bg-white/95 text-brand-primary text-[10.5px] font-extrabold shadow-sm">
                {product.categoryLabel}
              </span>
            )}

            <button
              type="button"
              onClick={() => toggleFavorite(product.id)}
              aria-label={isFav ? "حذف از علاقه‌مندی‌ها" : "افزودن به علاقه‌مندی‌ها"}
              aria-pressed={isFav}
              className={`absolute z-10 top-3.5 left-3.5 w-9 h-9 rounded-full grid place-items-center shadow-sm transition-colors ${
                isFav
                  ? "bg-[#E26773] text-white"
                  : "bg-white/90 text-[#8592A5] hover:bg-[#E26773] hover:text-white"
              }`}
            >
              <HeartIcon className="w-4 h-4" filled={isFav} />
            </button>

            <Image
              src={gallery[activeImage] || product.image}
              alt={product.title}
              fill
              sizes="(max-width: 1024px) 100vw, 560px"
              priority
              className="object-cover"
            />

            {gallery.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    setActiveImage((i) => (i - 1 + gallery.length) % gallery.length)
                  }
                  aria-label="تصویر قبلی"
                  className="absolute z-10 right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full border border-[#DBE5F2] bg-white/90 text-brand-primary grid place-items-center shadow"
                >
                  <ArrowLeftIcon className="w-5 h-5 -scale-x-100" />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveImage((i) => (i + 1) % gallery.length)}
                  aria-label="تصویر بعدی"
                  className="absolute z-10 left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full border border-[#DBE5F2] bg-white/90 text-brand-primary grid place-items-center shadow"
                >
                  <ArrowLeftIcon className="w-5 h-5" />
                </button>
              </>
            )}
          </div>

          <div className="mt-2.5 flex items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {gallery.map((img, i) => (
                <button
                  key={`${img}-${i}`}
                  type="button"
                  onClick={() => setActiveImage(i)}
                  className={`relative w-14 h-14 p-0.5 rounded-[10px] border bg-white overflow-hidden transition-all ${
                    i === activeImage
                      ? "border-brand-primary ring-2 ring-brand-primary/15"
                      : "border-[#DEE6F0]"
                  }`}
                >
                  <Image src={img} alt="" fill sizes="56px" className="object-cover rounded-lg" />
                </button>
              ))}
            </div>
            <span className="text-[10.5px] font-bold text-[#8794A6] tabular-nums shrink-0">
              {(activeImage + 1).toLocaleString("fa-IR")} از{" "}
              {gallery.length.toLocaleString("fa-IR")}
            </span>
          </div>

          <div className="mt-2.5 flex items-start gap-2 text-[10.5px] text-[#8794A6] leading-6">
            <ShieldIcon className="w-4 h-4 text-brand-primary shrink-0 mt-0.5" />
            <span>برای مشخصات نهایی، بسته‌بندی و موجودی سفارش‌های عمده با پشتیبانی هماهنگ کنید.</span>
          </div>
        </div>

        {/* کارت خلاصه و خرید */}
        <div className="p-5 lg:p-7 rounded-[19px] border border-[#E1E8F2] bg-white shadow-[0_14px_38px_rgba(19,47,88,0.055)] space-y-4">
          <div className="flex items-center justify-between gap-2 text-[10.5px] font-extrabold">
            <span className="text-brand-primary">{product.categoryLabel}</span>
            <span
              className={`px-2.5 py-1 rounded-full inline-flex items-center gap-1.5 ${
                product.inStock
                  ? "bg-emerald-50 text-brand-stock"
                  : "bg-rose-50 text-rose-600"
              }`}
            >
              <i
                className={`w-1.5 h-1.5 rounded-full ${
                  product.inStock ? "bg-[#56BC8A]" : "bg-rose-400"
                }`}
              />
              {product.inStock ? "موجود در انبار" : "ناموجود"}
            </span>
          </div>

          <h1 className="text-[22px] lg:text-[30px] font-black text-brand-ink leading-snug">
            {product.title}
          </h1>

          {product.subtitle && (
            <p className="text-[12.5px] text-[#718096] leading-7">{product.subtitle}</p>
          )}

          {/* مشخصات و انتخاب تنوع */}
          <div className="p-3.5 rounded-[13px] border border-[#E3EAF4] bg-gradient-to-br from-[#FBFCFE] to-[#F5F8FC] space-y-2.5">
            <div className="flex items-center justify-between">
              <h2 className="text-[12px] font-black text-brand-ink">مشخصات و انتخاب‌ها</h2>
              <span className="px-2 py-0.5 rounded-full bg-[#EAF2FF] text-brand-primary text-[9.5px] font-extrabold">
                کد: {product.sku}
              </span>
            </div>
            {product.packLabel && (
              <div className="flex items-center justify-between text-[11px] py-1 border-b border-[#E8EDF4]">
                <span className="text-[#7D899A]">نوع فروش</span>
                <strong className="text-brand-ink font-extrabold">{product.packLabel}</strong>
              </div>
            )}

            {product.variants.length > 0 && (
              <div className="space-y-2 pt-1">
                <span className="block text-[11px] font-extrabold text-[#718096]">
                  انتخاب تنوع:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {product.variants.map((variant) => {
                    const active = selectedVariant?.id === variant.id
                    return (
                      <button
                        key={variant.id}
                        type="button"
                        onClick={() => setSelectedVariant(variant)}
                        className={`min-h-[34px] px-3 rounded-[9px] border text-[11px] font-bold transition-all ${
                          active
                            ? "border-[#7EA5D7] bg-[#EDF4FE] text-brand-primary ring-2 ring-brand-primary/10"
                            : "border-[#E0E7F0] bg-white text-[#69788D] hover:border-[#A8BEDC]"
                        }`}
                      >
                        {variant.name}
                      </button>
                    )
                  })}
                </div>
              </div>
            )}
          </div>

          {/* باکس قیمت */}
          <div className="p-3.5 lg:p-4 rounded-[12px] border border-[#DCE8F8] bg-gradient-to-l from-[#F4F8FF] to-[#EDF4FE] flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-[10.5px] text-[#7E8DA2] block">قیمت همکاری</span>
              {product.salePrice && !selectedVariant && (
                <del className="text-[11px] text-[#8995A5] decoration-brand-deal tabular-nums block">
                  {formatPrice(product.basePrice)} تومان
                </del>
              )}
              <strong className="text-[22px] font-black text-brand-primary tabular-nums">
                {formatPrice(unitPrice)}{" "}
                <small className="text-xs font-semibold text-[#75849A]">تومان</small>
              </strong>
            </div>
            <small className="text-[10px] text-[#75849A] leading-6 max-w-[230px]">
              تخفیف‌های پلکانی خرید عمده در سبد خرید به‌صورت خودکار محاسبه می‌شوند.
            </small>
          </div>

          {/* تعداد و افزودن به سبد */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-[11.5px] font-bold text-[#728097]">
              <span>تعداد برای افزودن</span>
              <div className="w-[132px] h-10 px-1.5 rounded-xl border border-[#D7E3F4] bg-[#F5F8FD] flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setQty((q) => q + 1)}
                  aria-label="افزایش تعداد"
                  className="w-7 h-7 rounded-lg bg-brand-primary text-white grid place-items-center"
                >
                  <PlusIcon className="w-4 h-4" />
                </button>
                <span className="text-sm font-black text-brand-ink tabular-nums">
                  {qty.toLocaleString("fa-IR")}
                </span>
                <button
                  type="button"
                  disabled={qty <= 1}
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  aria-label="کاهش تعداد"
                  className="w-7 h-7 rounded-lg bg-white border border-[#D5E1F1] text-brand-primary grid place-items-center disabled:opacity-40"
                >
                  <MinusIcon className="w-4 h-4" />
                </button>
              </div>
            </div>

            <button
              type="button"
              disabled={!product.inStock}
              onClick={handleAdd}
              className={`w-full h-12 rounded-xl text-white text-[13px] font-extrabold flex items-center justify-center gap-2 transition-all disabled:opacity-50 ${
                added
                  ? "bg-brand-dark"
                  : "bg-gradient-to-l from-brand-primary-light via-brand-primary to-brand-primary-hover shadow-brand-btn"
              }`}
            >
              {added ? (
                <>
                  <Check className="w-5 h-5" />
                  <span>به سبد خرید افزوده شد</span>
                </>
              ) : (
                <>
                  <CartIcon className="w-5 h-5" />
                  <span>{product.inStock ? "افزودن به سبد خرید" : "ناموجود"}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleCopyQrLink}
              className="w-full h-10 rounded-xl border border-brand-line bg-white hover:bg-brand-pale text-brand-primary text-[11px] font-bold flex items-center justify-center gap-2 transition-colors"
            >
              <QrCode className="w-4 h-4" />
              <span>کپی لینک کوتاه QR (افزودن خودکار به سبد)</span>
            </button>
          </div>

          <div className="p-3 rounded-xl border border-[#DCE8F8] bg-[#F4F8FF] text-[#526780] text-[10.5px] leading-7 flex items-start gap-2">
            <TruckIcon className="w-4 h-4 text-brand-primary shrink-0 mt-0.5" />
            <span>
              هزینه و زمان ارسال بر اساس مقصد و حجم سفارش مشخص می‌شود؛ برای هماهنگی باربری از بخش{" "}
              <Link href="/contact#partner-inquiry" className="text-brand-primary font-extrabold hover:underline">
                درخواست همکاری
              </Link>{" "}
              اقدام کنید.
            </span>
          </div>
        </div>
      </section>

      {/* جدول مشخصات محصول */}
      <section className="p-5 lg:p-6 rounded-[16px] border border-[#E4EAF2] bg-white space-y-3">
        <div>
          <span className="text-[10.5px] font-extrabold text-brand-primary block">اطلاعات ثبت‌شده</span>
          <h2 className="text-[18px] font-black text-brand-ink">جدول مشخصات محصول</h2>
        </div>
        <div className="overflow-x-auto rounded-xl border border-[#E5EBF4]">
          <table className="w-full border-collapse text-right text-xs">
            <tbody>
              <tr className="border-b border-[#EAF0F6]">
                <th className="w-1/3 lg:w-1/4 p-3 bg-[#F7F9FC] text-[#61728A] font-extrabold">کد محصول</th>
                <td className="p-3 text-brand-ink font-semibold">{product.sku}</td>
              </tr>
              <tr className="border-b border-[#EAF0F6]">
                <th className="p-3 bg-[#F7F9FC] text-[#61728A] font-extrabold">دسته‌بندی</th>
                <td className="p-3 text-brand-ink font-semibold">{product.categoryLabel}</td>
              </tr>
              {product.packLabel && (
                <tr className="border-b border-[#EAF0F6]">
                  <th className="p-3 bg-[#F7F9FC] text-[#61728A] font-extrabold">نوع فروش</th>
                  <td className="p-3 text-brand-ink font-semibold">{product.packLabel}</td>
                </tr>
              )}
              <tr className="border-b border-[#EAF0F6]">
                <th className="p-3 bg-[#F7F9FC] text-[#61728A] font-extrabold">قیمت همکاری</th>
                <td className="p-3 text-brand-primary font-black tabular-nums">
                  {formatPrice(unitPrice)} تومان
                </td>
              </tr>
              <tr className="border-b border-[#EAF0F6]">
                <th className="p-3 bg-[#F7F9FC] text-[#61728A] font-extrabold">وضعیت موجودی</th>
                <td className="p-3 text-brand-ink font-semibold">
                  {product.inStock ? "موجود" : "ناموجود"}
                </td>
              </tr>
              {product.specs.map((spec) => (
                <tr key={spec.label} className="border-b last:border-b-0 border-[#EAF0F6]">
                  <th className="p-3 bg-[#F7F9FC] text-[#61728A] font-extrabold">{spec.label}</th>
                  <td className="p-3 text-brand-ink font-semibold">{spec.value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* درباره محصول */}
      {product.description && (
        <section className="p-5 lg:p-6 rounded-[16px] border border-[#E4EAF2] bg-white space-y-2">
          <span className="text-[10.5px] font-extrabold text-brand-primary block">اطلاعات کالا</span>
          <h2 className="text-[18px] font-black text-brand-ink">دربارهٔ محصول</h2>
          <p className="text-xs lg:text-[13px] leading-8 text-[#65758B] whitespace-pre-line">
            {product.description}
          </p>
        </section>
      )}

      {/* دیدگاه کاربران (متصل به PCC) */}
      <section className="p-5 lg:p-6 rounded-[16px] border border-brand-line bg-white space-y-4">
        <div className="flex items-end justify-between gap-2">
          <div>
            <span className="text-[10.5px] font-extrabold text-brand-primary block">نظرات</span>
            <h2 className="text-[18px] font-black text-brand-ink inline-flex items-center gap-2">
              دیدگاه خریداران
              <span className="min-w-[23px] h-[23px] px-1.5 rounded-full bg-[#EEF4FF] text-brand-primary text-[11px] font-black grid place-items-center tabular-nums">
                {comments.length.toLocaleString("fa-IR")}
              </span>
            </h2>
          </div>
        </div>

        {comments.length === 0 ? (
          <div className="p-5 rounded-xl border border-dashed border-[#D8E2F0] bg-[#FAFBFD] text-center text-xs text-[#8290A3] flex items-center justify-center gap-2">
            <UserIcon className="w-4 h-4 text-[#91A8C8]" />
            <span>هنوز دیدگاهی برای این محصول ثبت نشده است؛ شما اولین نفر باشید.</span>
          </div>
        ) : (
          <div className="space-y-2.5">
            {comments.map((c) => (
              <article
                key={c.id}
                className="p-3.5 rounded-xl border border-[#E8EDF4] bg-[#FCFDFE] flex items-start gap-3"
              >
                <span className="w-9 h-9 rounded-full bg-[#EAF2FF] text-brand-primary text-sm font-black grid place-items-center shrink-0">
                  {c.authorName.trim().slice(0, 1) || "ک"}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <strong className="text-xs font-extrabold text-brand-ink">{c.authorName}</strong>
                    {c.rating && (
                      <span className="text-[10.5px] text-amber-600 font-bold">
                        {"★".repeat(Math.min(5, Math.max(1, c.rating)))}
                      </span>
                    )}
                    <time className="text-[10px] text-[#97A2B1]">
                      {new Date(c.createdAt).toLocaleDateString("fa-IR")}
                    </time>
                  </div>
                  <p className="mt-1 text-xs text-[#5F6F86] leading-7 whitespace-pre-wrap">{c.body}</p>
                </div>
              </article>
            ))}
          </div>
        )}

        <form
          onSubmit={handleCommentSubmit}
          className="pt-4 border-t border-[#EDF1F6] space-y-3"
        >
          <h3 className="text-sm font-black text-brand-ink">دیدگاه خود را ثبت کنید</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="space-y-1 text-[11px] font-bold text-[#5F6F86]">
              <span>نام نمایشی</span>
              <input
                required
                minLength={2}
                maxLength={60}
                value={commentName}
                onChange={(e) => setCommentName(e.target.value)}
                className="w-full h-10 px-3 rounded-[9px] border border-[#E1E7F0] text-xs outline-none focus:border-[#9BB9E2]"
              />
            </label>
            <label className="space-y-1 text-[11px] font-bold text-[#5F6F86]">
              <span>امتیاز شما</span>
              <select
                value={commentRating}
                onChange={(e) => setCommentRating(Number(e.target.value))}
                className="w-full h-10 px-3 rounded-[9px] border border-[#E1E7F0] text-xs outline-none focus:border-[#9BB9E2]"
              >
                <option value={5}>۵ از ۵ — عالی</option>
                <option value={4}>۴ از ۵ — خوب</option>
                <option value={3}>۳ از ۵ — متوسط</option>
                <option value={2}>۲ از ۵ — ضعیف</option>
                <option value={1}>۱ از ۵ — خیلی ضعیف</option>
              </select>
            </label>
            <label className="sm:col-span-2 space-y-1 text-[11px] font-bold text-[#5F6F86]">
              <span>متن دیدگاه (حداقل ۱۰ کاراکتر)</span>
              <textarea
                required
                minLength={10}
                maxLength={1000}
                rows={3}
                value={commentBody}
                onChange={(e) => setCommentBody(e.target.value)}
                placeholder="تجربه یا پرسش خود دربارهٔ این کالا را بنویسید..."
                className="w-full p-3 rounded-[9px] border border-[#E1E7F0] text-xs outline-none focus:border-[#9BB9E2]"
              />
            </label>
          </div>
          <button
            type="submit"
            disabled={commentBusy}
            className="h-10 px-5 rounded-xl bg-brand-primary text-white text-xs font-extrabold inline-flex items-center gap-1.5 disabled:opacity-50"
          >
            <span>{commentBusy ? "در حال ارسال..." : "ثبت دیدگاه"}</span>
            <ArrowLeftIcon className="w-3.5 h-3.5" />
          </button>
          {commentStatus && (
            <p role="status" className="text-xs text-[#526780] font-semibold">
              {commentStatus}
            </p>
          )}
        </form>
      </section>

      {/* محصولات مرتبط */}
      {related.length > 0 && (
        <section className="space-y-4 pt-2">
          <div className="flex items-end justify-between">
            <div>
              <span className="text-[11px] font-extrabold text-brand-primary block">انتخاب‌های دیگر</span>
              <h2 className="text-[20px] font-black text-brand-ink">محصولات مرتبط</h2>
            </div>
            <Link
              href="/products"
              className="inline-flex items-center gap-1 text-xs font-extrabold text-brand-primary"
            >
              <span>بازگشت به فروشگاه</span>
              <ArrowLeftIcon className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="hidden lg:grid grid-cols-4 gap-4">
            {related.map((p) => (
              <DesktopProductCard key={p.id} product={p} />
            ))}
          </div>
          <div className="lg:hidden space-y-2.5">
            {related.map((p) => (
              <MobileProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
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
