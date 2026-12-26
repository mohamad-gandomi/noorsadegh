"use client"

import React from "react"
import Link from "next/link"
import Image from "next/image"
import { Heart, Minus, Plus, ShoppingCart } from "lucide-react"
import type { Product } from "@/types/store"
import { useCart } from "@/context/CartContext"
import { formatPrice } from "@/lib/utils"

export function DesktopProductCard({ product }: { product: Product }) {
  const { addItem, updateQuantity, getQuantity, favorites, toggleFavorite } = useCart()
  const defaultVariant = product.variants[0]
  const qty = getQuantity(product.id, defaultVariant?.id)
  const isFav = favorites.includes(product.id)
  const activePrice = product.salePrice ?? product.basePrice

  return (
    <article className="h-full min-w-0 flex flex-col overflow-hidden rounded-card border border-brand-line bg-white hover:-translate-y-1 hover:border-[#CEDCF1] hover:shadow-[0_14px_34px_rgba(17,48,91,0.09)] transition-all">
      <div className="relative aspect-square mx-2.5 mt-2.5 overflow-hidden rounded-[11px] bg-gradient-to-br from-[#F2F6FD] to-[#E8F0FC]">
        {product.discountPercent ? (
          <span className="absolute z-10 top-2 right-2 px-2 py-0.5 rounded-full bg-brand-deal text-white text-[9.5px] font-black shadow-sm">
            {product.discountPercent.toLocaleString("fa-IR")}٪ تخفیف
          </span>
        ) : product.badge ? (
          <span className="absolute z-10 top-2 right-2 px-2 py-0.5 rounded-full bg-brand-primary text-white text-[9.5px] font-extrabold">
            {product.badge}
          </span>
        ) : null}

        <button
          type="button"
          onClick={() => toggleFavorite(product.id)}
          aria-label={isFav ? "حذف از علاقه‌مندی‌ها" : "افزودن به علاقه‌مندی‌ها"}
          aria-pressed={isFav}
          className={`absolute z-10 top-2 left-2 w-7 h-7 rounded-full grid place-items-center transition-all ${
            isFav
              ? "bg-[#E26773] text-white"
              : "bg-white/90 text-[#8592A5] hover:bg-[#E26773] hover:text-white"
          }`}
        >
          <Heart className={`w-3.5 h-3.5 ${isFav ? "fill-current" : ""}`} />
        </button>

        <Link href={`/products/${encodeURIComponent(product.slug)}`} className="block w-full h-full">
          <Image
            src={product.image}
            alt={product.title}
            fill
            sizes="(max-width: 1240px) 25vw, 290px"
            className="object-cover hover:scale-[1.04] transition-transform duration-300"
          />
        </Link>
      </div>

      <div className="flex-1 flex flex-col p-3.5 pt-3">
        <div className="flex items-center justify-between gap-2 text-[9.5px] text-[#9AA5B4]">
          <span className="truncate">کد: {product.sku}</span>
          <span className={`inline-flex items-center gap-1 whitespace-nowrap ${product.inStock ? "text-brand-stock" : "text-rose-500"}`}>
            <i className={`w-1.5 h-1.5 rounded-full ${product.inStock ? "bg-[#56BC8A]" : "bg-rose-400"}`} />
            {product.inStock ? "موجود" : "ناموجود"}
          </span>
        </div>

        <Link href={`/products/${encodeURIComponent(product.slug)}`}>
          <h3 className="mt-2 min-h-[44px] text-[14.5px] font-extrabold leading-relaxed text-brand-ink hover:text-brand-primary transition-colors line-clamp-2">
            {product.title}
          </h3>
        </Link>

        {product.subtitle && (
          <p className="mt-0.5 text-[11.5px] text-[#708097] line-clamp-1">{product.subtitle}</p>
        )}

        {product.packLabel && (
          <div className="mt-2 px-2 py-1 rounded-lg border border-[#E7EDF6] bg-[#F7F9FC] flex items-center justify-between text-[10px]">
            <span className="text-[#8794A6]">نوع فروش</span>
            <span className="text-brand-primary font-extrabold">{product.packLabel}</span>
          </div>
        )}

        <div className="mt-auto pt-3 border-t border-[#F0F2F6] flex items-end justify-between gap-2">
          <span className="text-[9.5px] text-[#98A3B1]">قیمت همکاری</span>
          <div className="flex flex-col items-end">
            {product.salePrice && (
              <del className="text-[10px] text-[#8995A5] decoration-brand-deal tabular-nums">
                {formatPrice(product.basePrice)}
              </del>
            )}
            <strong
              className={`text-[14.5px] font-black whitespace-nowrap tabular-nums ${
                product.salePrice ? "text-brand-deal-dark" : "text-brand-primary"
              }`}
            >
              {formatPrice(activePrice)}{" "}
              <small className="text-[9.5px] font-medium text-[#8B97A8]">تومان</small>
            </strong>
          </div>
        </div>

        {qty === 0 ? (
          <button
            type="button"
            disabled={!product.inStock}
            onClick={() => addItem(product, 1, defaultVariant)}
            className="mt-3 w-full h-11 rounded-xl text-white text-[12.5px] font-extrabold flex items-center justify-center gap-2 bg-gradient-to-l from-brand-primary-light via-brand-primary to-brand-primary-hover shadow-brand-btn hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            <ShoppingCart className="w-4 h-4" />
            <span>{product.inStock ? "افزودن به سبد" : "ناموجود"}</span>
          </button>
        ) : (
          <div className="mt-3 w-full h-11 px-1.5 rounded-xl border border-[#D7E3F4] bg-[#F5F8FD] flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => updateQuantity(product.id, qty + 1, defaultVariant?.id)}
              aria-label="افزایش تعداد"
              className="w-8 h-8 rounded-[9px] bg-brand-primary text-white grid place-items-center hover:bg-brand-dark transition-colors"
            >
              <Plus className="w-4 h-4" />
            </button>
            <span className="text-[16px] font-black text-brand-ink tabular-nums">
              {qty.toLocaleString("fa-IR")}
            </span>
            <button
              type="button"
              onClick={() => updateQuantity(product.id, qty - 1, defaultVariant?.id)}
              aria-label="کاهش تعداد"
              className="w-8 h-8 rounded-[9px] bg-white border border-[#D5E1F1] text-brand-primary grid place-items-center hover:bg-brand-primary hover:text-white transition-colors"
            >
              <Minus className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </article>
  )
}
