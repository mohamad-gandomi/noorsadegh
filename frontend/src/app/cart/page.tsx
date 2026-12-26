"use client"

import React from "react"
import Link from "next/link"
import Image from "next/image"
import { Trash2 } from "lucide-react"
import { ArrowLeftIcon, CartIcon, MinusIcon, PlusIcon } from "@/components/common/BrandIcons"
import { useCart } from "@/context/CartContext"
import { Breadcrumb } from "@/components/common/Breadcrumb"
import { formatPrice } from "@/lib/utils"

export default function CartPage() {
  const {
    items,
    totalQuantity,
    subtotal,
    savings,
    pricingError,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart()

  return (
    <div className="max-w-site mx-auto px-3.5 lg:px-6 pt-5 lg:pt-7 pb-28 lg:pb-12">
      <Breadcrumb items={[{ label: "خانه", href: "/" }, { label: "سبد خرید" }]} />

      <header className="mb-6 space-y-1">
        <span className="text-[11px] font-extrabold text-brand-primary block">مرور سفارش</span>
        <h1 className="text-[24px] lg:text-[34px] font-black text-brand-ink leading-tight">
          سبد خرید
        </h1>
        <p className="text-[12px] lg:text-[13px] text-brand-muted">
          تعداد اقلام را تغییر دهید یا پیش از ادامه، فهرست سفارش خود را مرور کنید.
        </p>
      </header>

      {pricingError && (
        <p
          role="alert"
          className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700"
        >
          {pricingError}
        </p>
      )}

      <div
        className={`grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_330px] items-start gap-5 ${
          items.length === 0 ? "opacity-95" : ""
        }`}
      >
        <section aria-label="اقلام سبد خرید">
          {items.length === 0 ? (
            <div className="p-11 rounded-[16px] border border-dashed border-[#C7D8F1] bg-brand-pale flex flex-col items-center gap-2.5 text-center">
              <CartIcon className="w-10 h-10 text-[#7FA6DC]" />
              <h2 className="text-[17px] font-black text-brand-ink">سبد خریدتان خالی است</h2>
              <p className="text-xs text-[#7D8BA0]">
                از فروشگاه، محصولات موردنیازتان را به سبد اضافه کنید یا درخواست همکاری ثبت کنید.
              </p>
              <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
                <Link
                  href="/products"
                  className="h-10 px-5 rounded-xl bg-brand-primary text-white text-xs font-extrabold inline-flex items-center gap-1.5"
                >
                  <span>رفتن به فروشگاه</span>
                  <ArrowLeftIcon className="w-4 h-4" />
                </Link>
                <Link
                  href="/contact#partner-inquiry"
                  className="h-10 px-4 rounded-xl border border-brand-line bg-white text-brand-ink text-xs font-bold inline-flex items-center"
                >
                  درخواست همکاری
                </Link>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {items.map((item) => {
                const unit =
                  item.variant?.price ?? item.product.salePrice ?? item.product.basePrice
                return (
                  <article
                    key={`${item.product.id}-${item.variant?.id || "default"}`}
                    className="p-3.5 rounded-[15px] border border-brand-line bg-white grid grid-cols-[78px_minmax(0,1fr)] sm:grid-cols-[94px_minmax(0,1fr)_auto] items-center gap-3.5"
                  >
                    <Link
                      href={`/products/${encodeURIComponent(item.product.slug)}`}
                      className="relative w-[78px] h-[78px] sm:w-[94px] sm:h-[94px] rounded-[11px] overflow-hidden bg-[#F2F6FD]"
                    >
                      <Image
                        src={item.variant?.image || item.product.image}
                        alt={item.product.title}
                        fill
                        sizes="94px"
                        className="object-cover"
                      />
                    </Link>

                    <div className="min-w-0 space-y-1">
                      <span className="text-[10px] text-[#96A2B2] block">
                        کد: {item.variant?.sku || item.product.sku}
                      </span>
                      <h2 className="text-[13px] lg:text-[14px] font-extrabold text-brand-ink leading-snug line-clamp-2">
                        <Link
                          href={`/products/${encodeURIComponent(item.product.slug)}`}
                          className="hover:text-brand-primary transition-colors"
                        >
                          {item.product.title}
                        </Link>
                      </h2>
                      {item.variant && (
                        <p className="text-[11px] text-[#8390A3]">{item.variant.name}</p>
                      )}
                      <p className="text-[12px] font-black text-brand-primary tabular-nums">
                        {formatPrice(unit)} تومان
                      </p>
                    </div>

                    <div className="col-span-2 sm:col-span-1 flex sm:flex-col items-center sm:items-end justify-between gap-2">
                      <div className="min-h-[34px] p-1 rounded-[9px] border border-[#DCE6F3] bg-[#F7F9FC] flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.product.id, item.quantity + 1, item.variant?.id)
                          }
                          aria-label="افزایش تعداد"
                          className="w-7 h-7 rounded-[7px] bg-brand-primary text-white grid place-items-center"
                        >
                          <PlusIcon className="w-3.5 h-3.5" />
                        </button>
                        <output className="min-w-[24px] text-center text-xs font-extrabold text-brand-ink tabular-nums">
                          {item.quantity.toLocaleString("fa-IR")}
                        </output>
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.product.id, item.quantity - 1, item.variant?.id)
                          }
                          aria-label="کاهش تعداد"
                          className="w-7 h-7 rounded-[7px] bg-[#E8F0FC] text-brand-primary grid place-items-center"
                        >
                          <MinusIcon className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeItem(item.product.id, item.variant?.id)}
                        className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-[#B45561] hover:text-[#8E303D]"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>حذف</span>
                      </button>
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </section>

        <aside className="lg:sticky lg:top-[152px] p-5 rounded-[15px] border border-brand-line bg-white shadow-[0_10px_28px_rgba(15,42,82,0.045)] space-y-3">
          <h2 className="text-[15px] font-black text-brand-ink">خلاصه سفارش</h2>
          <div className="space-y-2 text-[11.5px]">
            <div className="flex items-center justify-between text-[#7D899A]">
              <span>تعداد کالا</span>
              <strong className="text-brand-ink font-extrabold tabular-nums">
                {totalQuantity.toLocaleString("fa-IR")}
              </strong>
            </div>
            <div className="flex items-center justify-between text-[#7D899A]">
              <span>جمع اقلام</span>
              <strong className="text-brand-ink font-extrabold tabular-nums">
                {formatPrice(subtotal + savings)} تومان
              </strong>
            </div>
            {savings > 0 && (
              <div className="flex items-center justify-between text-brand-stock">
                <span>تخفیف عمده / ویژه</span>
                <strong className="font-extrabold tabular-nums">
                  -{formatPrice(savings)} تومان
                </strong>
              </div>
            )}
            <div className="flex items-center justify-between text-[#7D899A]">
              <span>هزینه ارسال</span>
              <span>پس از هماهنگی</span>
            </div>
            <div className="pt-3 mt-2 border-t border-[#EDF0F5] flex items-center justify-between">
              <span className="text-xs font-extrabold text-brand-ink">جمع کالاها</span>
              <strong className="text-[17px] font-black text-brand-primary tabular-nums">
                {formatPrice(subtotal)} تومان
              </strong>
            </div>
          </div>

          <Link
            href="/checkout"
            aria-disabled={items.length === 0}
            className={`w-full h-11 rounded-xl text-white text-xs font-extrabold flex items-center justify-center gap-1.5 transition-colors ${
              items.length === 0
                ? "bg-brand-primary/40 pointer-events-none"
                : "bg-brand-primary hover:bg-brand-primary-hover shadow-brand-btn"
            }`}
          >
            <span>ادامه به ثبت سفارش</span>
            <ArrowLeftIcon className="w-4 h-4" />
          </Link>

          {items.length > 0 && (
            <button
              type="button"
              onClick={clearCart}
              className="w-full h-9 rounded-xl border border-rose-200 bg-rose-50/40 text-rose-700 text-[11px] font-bold hover:bg-rose-50 transition-colors"
            >
              خالی‌کردن سبد
            </button>
          )}

          <p className="text-[10px] text-[#8B97A8] leading-6">
            هزینه و زمان ارسال با توجه به مقصد و حجم سفارش، پیش از نهایی‌شدن با شما هماهنگ می‌شود.
          </p>
        </aside>
      </div>
    </div>
  )
}
