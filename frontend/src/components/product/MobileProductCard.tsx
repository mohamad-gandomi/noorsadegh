"use client"

import React, { useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { ArrowLeft, Check, Minus, Plus, ShoppingBag } from "lucide-react"
import type { Product } from "@/types/store"
import { useCart } from "@/context/CartContext"
import { formatPrice } from "@/lib/utils"

/**
 * کارت محصول موبایل — الگوی فشرده و سریع Mini Bottle با پالت رنگ نورصادق
 */
export function MobileProductCard({ product }: { product: Product }) {
  const { addItem } = useCart()
  const [qty, setQty] = useState(1)
  const [added, setAdded] = useState(false)
  const activePrice = product.salePrice ?? product.basePrice

  const handleAdd = () => {
    addItem(product, qty, product.variants[0])
    setAdded(true)
    setTimeout(() => setAdded(false), 1800)
  }

  return (
    <article className="rounded-card border border-brand-line bg-white p-3 flex flex-col gap-2.5 shadow-[0_3px_14px_rgba(14,43,89,0.04)]">
      <div className="grid grid-cols-[78px_minmax(0,1fr)] gap-2.5 items-start">
        <Link
          href={`/products/${encodeURIComponent(product.slug)}`}
          className="relative w-[78px] h-[78px] rounded-xl overflow-hidden bg-brand-pale border border-brand-line/70 shrink-0"
        >
          <Image src={product.image} alt={product.title} fill sizes="78px" className="object-cover" />
          {product.discountPercent && (
            <span className="absolute top-1 right-1 px-1.5 py-0.5 rounded-full bg-brand-deal text-white text-[8.5px] font-black leading-none">
              {product.discountPercent.toLocaleString("fa-IR")}٪
            </span>
          )}
        </Link>

        <div className="min-w-0">
          <Link
            href={`/products/${encodeURIComponent(product.slug)}`}
            className="text-[12.5px] font-extrabold text-brand-ink leading-snug line-clamp-2"
          >
            {product.title}
          </Link>
          {product.subtitle && (
            <p className="mt-0.5 text-[10.5px] text-brand-muted line-clamp-1">
              {product.subtitle}
            </p>
          )}
          <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
            {product.packLabel && (
              <span className="px-1.5 py-0.5 rounded bg-brand-soft text-brand-primary text-[9px] font-bold">
                {product.packLabel}
              </span>
            )}
            <span className="px-1.5 py-0.5 rounded bg-[#F1F5F9] text-[#52627A] text-[9px] font-medium">
              {product.inStock ? "موجود" : "ناموجود"} | {product.sku}
            </span>
          </div>
        </div>
      </div>

      {/* ردیف انتخاب تعداد و محاسبه قیمت */}
      <div className="flex items-center justify-between bg-brand-pale rounded-xl px-2.5 py-2 border border-brand-line/70">
        <div className="flex items-center gap-1.5">
          <span className="text-[10.5px] text-brand-muted font-medium">تعداد:</span>
          <div className="flex items-center gap-1 bg-white border border-brand-line rounded-lg p-0.5">
            <button
              type="button"
              onClick={() => setQty((q) => q + 1)}
              aria-label="افزایش"
              className="w-6 h-6 rounded bg-brand-primary text-white grid place-items-center"
            >
              <Plus className="w-3 h-3" />
            </button>
            <input
              type="number"
              value={qty}
              onChange={(e) => setQty(Math.max(1, parseInt(e.target.value, 10) || 1))}
              aria-label="تعداد"
              className="w-10 text-center text-[11.5px] font-extrabold bg-transparent outline-none tabular-nums"
            />
            <button
              type="button"
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              aria-label="کاهش"
              className="w-6 h-6 rounded bg-brand-pale text-brand-ink grid place-items-center"
            >
              <Minus className="w-3 h-3" />
            </button>
          </div>
        </div>

        <div className="text-left">
          {product.salePrice && (
            <del className="text-[9.5px] text-brand-muted block tabular-nums">
              {formatPrice(product.basePrice * qty)}
            </del>
          )}
          <span className="text-[12.5px] font-black text-brand-primary tabular-nums">
            {formatPrice(activePrice * qty)}
          </span>
          <span className="text-[9px] text-brand-muted mr-1">تومان</span>
        </div>
      </div>

      {/* اکشن‌ها */}
      <div className="flex items-center gap-2 pt-0.5">
        <Link
          href={`/products/${encodeURIComponent(product.slug)}`}
          className="h-9 px-3 rounded-lg bg-[#F1F5F9] text-brand-ink text-[11px] font-bold flex items-center gap-1"
        >
          <span>جزئیات</span>
          <ArrowLeft className="w-3 h-3 text-brand-muted" />
        </Link>
        <button
          type="button"
          disabled={!product.inStock}
          onClick={handleAdd}
          className={`flex-1 h-9 px-3 rounded-lg text-white text-[11.5px] font-extrabold flex items-center justify-center gap-1.5 transition-all active:scale-95 disabled:opacity-50 ${
            added ? "bg-brand-dark" : "bg-brand-primary hover:bg-brand-primary-hover"
          }`}
        >
          {added ? (
            <>
              <Check className="w-3.5 h-3.5" />
              <span>افزوده شد</span>
            </>
          ) : (
            <>
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>افزودن به سبد</span>
            </>
          )}
        </button>
      </div>
    </article>
  )
}
