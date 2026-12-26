"use client"

import React from "react"
import Link from "next/link"
import Image from "next/image"
import {
  CartIcon,
  HeartIcon,
  MinusIcon,
  PlusIcon,
} from "@/components/common/BrandIcons"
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
    <article className="group h-full min-w-0 flex flex-col overflow-hidden rounded-[16px] border border-brand-line bg-white transition-all duration-[230ms] hover:-translate-y-[4px] hover:border-[#CEDCF1] hover:shadow-[0_14px_34px_rgba(17,48,91,0.09)]">
      <div className="relative aspect-square mx-[10px] mt-[10px] overflow-hidden rounded-[11px] bg-gradient-to-br from-[#F2F6FD] to-[#E8F0FC]">
        {product.discountPercent ? (
          <span className="absolute z-10 top-[9px] right-[9px] px-[8px] py-[3px] rounded-[20px] bg-brand-deal text-white text-[9px] font-black shadow-[0_4px_11px_rgba(174,30,53,0.22)]">
            {product.discountPercent.toLocaleString("fa-IR")}٪ تخفیف
          </span>
        ) : product.badge ? (
          <span className="absolute z-10 top-[9px] right-[9px] px-[8px] py-[3px] rounded-[20px] bg-brand-primary text-white text-[9px] font-extrabold">
            {product.badge}
          </span>
        ) : null}

        <button
          type="button"
          onClick={() => toggleFavorite(product.id)}
          aria-label={isFav ? "حذف از علاقه‌مندی‌ها" : "افزودن به علاقه‌مندی‌ها"}
          aria-pressed={isFav}
          className={`absolute z-10 top-[8px] left-[8px] w-[29px] h-[29px] rounded-full border border-[#0047AB]/[0.09] grid place-items-center transition-all duration-200 hover:scale-[1.05] ${
            isFav
              ? "bg-[#E26773] text-white"
              : "bg-white/[0.88] text-[#8592A5] hover:bg-[#E26773] hover:text-white"
          }`}
        >
          <HeartIcon className="w-[15px] h-[15px]" filled={isFav} />
        </button>

        <Link href={`/products/${encodeURIComponent(product.slug)}`} className="block w-full h-full">
          <Image
            src={product.image}
            alt={product.title}
            fill
            sizes="(max-width: 1240px) 25vw, 290px"
            className="object-cover transition-transform duration-300 group-hover:scale-[1.035]"
          />
        </Link>
      </div>

      <div className="flex-1 flex flex-col pt-[12px] px-[13px] pb-[14px]">
        <div className="flex items-center justify-between gap-[8px] text-[9px] text-[#9AA5B4]">
          <span className="truncate">کد محصول: {product.sku}</span>
          <span className={`inline-flex items-center gap-[4px] whitespace-nowrap ${product.inStock ? "text-brand-stock" : "text-rose-500"}`}>
            <i className={`w-[5px] h-[5px] rounded-full ${product.inStock ? "bg-[#56BC8A]" : "bg-rose-400"}`} />
            {product.inStock ? "موجود" : "ناموجود"}
          </span>
        </div>

        <Link href={`/products/${encodeURIComponent(product.slug)}`}>
          <h3 className="mt-[8px] mb-[2px] min-h-[42px] text-[16px] font-extrabold leading-[1.65] text-brand-ink hover:text-brand-primary transition-colors line-clamp-2">
            {product.title}
          </h3>
        </Link>

        {product.subtitle && (
          <p className="m-0 min-h-[31px] text-[14px] leading-[1.65] text-[#708097] line-clamp-1">
            {product.subtitle}
          </p>
        )}

        {product.packLabel && (
          <div className="mt-[7px] min-h-[32px] py-[4px] px-[7px] rounded-[8px] border border-[#E7EDF6] bg-[#F7F9FC] flex items-center justify-between gap-[6px]">
            <span className="text-[9px] text-[#8794A6] whitespace-nowrap">نوع فروش</span>
            <span className="text-[10.1px] text-brand-primary font-extrabold truncate">
              {product.packLabel}
            </span>
          </div>
        )}

        <div className="mt-[11px] mb-auto pt-[9px] border-t border-[#F0F2F6] flex items-end justify-between gap-[8px]">
          <span className="text-[9px] text-[#98A3B1]">قیمت همکاری از</span>
          <div className="flex flex-col items-end gap-[2px]">
            {product.salePrice && (
              <del className="text-[9.3px] leading-[1.4] text-[#8995A5] decoration-brand-deal decoration-[1.5px] tabular-nums">
                {formatPrice(product.basePrice)}
              </del>
            )}
            <strong
              className={`text-[14.6px] font-black whitespace-nowrap leading-[1.45] tabular-nums ${
                product.salePrice ? "text-brand-deal-dark" : "text-brand-primary"
              }`}
            >
              {formatPrice(activePrice)}{" "}
              <small className="text-[9px] font-medium text-[#8B97A8]">تومان</small>
            </strong>
          </div>
        </div>

        {qty === 0 ? (
          <button
            type="button"
            disabled={!product.inStock}
            onClick={() => addItem(product, 1, defaultVariant)}
            className="mt-[12px] w-full min-h-[44px] px-[11px] rounded-[12px] text-white text-[12.3px] font-extrabold flex items-center justify-center gap-[7px] shadow-[0_6px_15px_rgba(0,71,171,0.18)] transition-all duration-200 hover:-translate-y-[2px] hover:shadow-[0_9px_20px_rgba(0,71,171,0.25)] active:translate-y-0 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
            style={{ background: "linear-gradient(135deg, #0755BD 0%, #0047AB 58%, #003A8C 100%)" }}
          >
            <CartIcon className="w-[17px] h-[17px]" />
            <span>{product.inStock ? "افزودن به سبد" : "ناموجود"}</span>
          </button>
        ) : (
          <div className="mt-[12px] w-full min-h-[44px] p-[4px] rounded-[12px] border border-[#D7E3F4] bg-[#F5F8FD] shadow-[inset_0_1px_2px_rgba(20,49,88,0.035)] flex items-center justify-between gap-[6px]">
            <button
              type="button"
              onClick={() => updateQuantity(product.id, qty + 1, defaultVariant?.id)}
              aria-label="افزایش تعداد"
              className="w-[34px] h-[34px] flex-[0_0_34px] rounded-[9px] text-white grid place-items-center shadow-[0_3px_7px_rgba(0,71,171,0.13)] transition-all hover:bg-brand-dark hover:-translate-y-[1px]"
              style={{ background: "linear-gradient(135deg, #0755BD, #0047AB)" }}
            >
              <PlusIcon className="w-[17px] h-[17px]" />
            </button>
            <span className="flex-1 text-[17.9px] font-black text-brand-ink text-center leading-none tabular-nums">
              {qty.toLocaleString("fa-IR")}
            </span>
            <button
              type="button"
              onClick={() => updateQuantity(product.id, qty - 1, defaultVariant?.id)}
              aria-label="کاهش تعداد"
              className="w-[34px] h-[34px] flex-[0_0_34px] rounded-[9px] bg-white border border-[#D5E1F1] text-brand-primary grid place-items-center transition-all hover:bg-brand-primary hover:border-brand-primary hover:text-white"
            >
              <MinusIcon className="w-[17px] h-[17px]" />
            </button>
          </div>
        )}
      </div>
    </article>
  )
}
