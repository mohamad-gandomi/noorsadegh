"use client"

import React from "react"
import Link from "next/link"
import Image from "next/image"
import { ArrowLeft, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react"
import { useCart } from "@/context/CartContext"
import { formatPrice } from "@/lib/utils"

export default function CartPage() {
  const {
    items,
    subtotal,
    savings,
    pricingError,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart()

  return (
    <div className="max-w-site mx-auto px-3.5 lg:px-6 pt-5 lg:pt-8 pb-28 lg:pb-10 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <span className="text-[11px] font-extrabold text-brand-primary block">سبد سفارش</span>
          <h1 className="text-[20px] lg:text-[26px] font-black text-brand-ink">سبد خرید</h1>
        </div>
        {items.length > 0 && (
          <button
            type="button"
            onClick={clearCart}
            className="text-xs font-bold text-rose-600 hover:underline"
          >
            پاک کردن سبد
          </button>
        )}
      </div>

      {pricingError && (
        <p role="alert" className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
          {pricingError}
        </p>
      )}

      {items.length === 0 ? (
        <div className="p-12 rounded-[20px] border border-dashed border-brand-line bg-brand-pale text-center space-y-3">
          <ShoppingBag className="w-10 h-10 text-brand-primary mx-auto opacity-70" />
          <p className="text-sm font-extrabold text-brand-ink">سبد خرید شما خالی است</p>
          <p className="text-xs text-brand-muted">
            می‌توانید از فروشگاه یا بخش سفارش سریع (CSV) محصولات را اضافه کنید.
          </p>
          <div className="flex items-center justify-center gap-2 pt-2">
            <Link
              href="/products"
              className="h-10 px-5 rounded-xl bg-brand-primary text-white text-xs font-extrabold inline-flex items-center gap-1.5"
            >
              <span>مشاهده محصولات</span>
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <Link
              href="/quick-order"
              className="h-10 px-4 rounded-xl border border-brand-line bg-white text-brand-ink text-xs font-bold inline-flex items-center"
            >
              سفارش سریع
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_360px] gap-6 items-start">
          <div className="space-y-3">
            {items.map((item) => {
              const unit =
                item.variant?.price ?? item.product.salePrice ?? item.product.basePrice
              return (
                <article
                  key={`${item.product.id}-${item.variant?.id || "default"}`}
                  className="p-3.5 rounded-card border border-brand-line bg-white flex items-center gap-3.5"
                >
                  <div className="relative w-20 h-20 rounded-xl overflow-hidden bg-brand-pale shrink-0">
                    <Image
                      src={item.variant?.image || item.product.image}
                      alt={item.product.title}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0 space-y-1">
                    <Link
                      href={`/products/${encodeURIComponent(item.product.slug)}`}
                      className="text-sm font-extrabold text-brand-ink line-clamp-1"
                    >
                      {item.product.title}
                    </Link>
                    {item.variant && (
                      <p className="text-[11px] text-brand-muted">{item.variant.name}</p>
                    )}
                    <p className="text-xs font-bold text-brand-primary tabular-nums">
                      {formatPrice(unit)} تومان
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <button
                      type="button"
                      onClick={() => removeItem(item.product.id, item.variant?.id)}
                      aria-label="حذف"
                      className="text-brand-muted hover:text-rose-600 p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                    <div className="flex items-center gap-1.5 border border-brand-line rounded-xl p-0.5 bg-brand-pale">
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.product.id, item.quantity - 1, item.variant?.id)
                        }
                        className="w-7 h-7 rounded-lg bg-white grid place-items-center text-brand-ink"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="min-w-[28px] text-center text-xs font-black tabular-nums">
                        {item.quantity.toLocaleString("fa-IR")}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.product.id, item.quantity + 1, item.variant?.id)
                        }
                        className="w-7 h-7 rounded-lg bg-brand-primary grid place-items-center text-white"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>

          <aside className="p-5 rounded-card border border-brand-line bg-brand-pale/60 space-y-4">
            <h2 className="text-sm font-black text-brand-ink">خلاصه سفارش</h2>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-brand-muted">جمع کالاها</span>
                <span className="font-bold tabular-nums">{formatPrice(subtotal + savings)} تومان</span>
              </div>
              {savings > 0 && (
                <div className="flex justify-between text-brand-stock">
                  <span>تخفیف عمده / ویژه</span>
                  <span className="font-extrabold tabular-nums">-{formatPrice(savings)} تومان</span>
                </div>
              )}
              <div className="flex justify-between pt-3 border-t border-brand-line text-sm">
                <span className="font-extrabold text-brand-ink">مبلغ قابل پرداخت</span>
                <strong className="font-black text-brand-primary tabular-nums">
                  {formatPrice(subtotal)} تومان
                </strong>
              </div>
            </div>
            <Link
              href="/checkout"
              className="w-full h-12 rounded-xl bg-brand-primary hover:bg-brand-primary-hover text-white text-sm font-extrabold flex items-center justify-center gap-2 shadow-brand-btn"
            >
              <span>ادامه و ثبت سفارش</span>
              <ArrowLeft className="w-4 h-4" />
            </Link>
          </aside>
        </div>
      )}
    </div>
  )
}
