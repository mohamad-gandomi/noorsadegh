"use client"

import React, { useState } from "react"
import Link from "next/link"
import { ArrowLeftIcon, HeadsetIcon } from "@/components/common/BrandIcons"
import { useCatalog } from "@/context/CatalogContext"

export function DesktopMegaMenu({ onClose }: { onClose: () => void }) {
  const { categories } = useCatalog()
  const [activeIndex, setActiveIndex] = useState(0)

  if (categories.length === 0) return null
  const activeCat = categories[activeIndex] || categories[0]

  return (
    <div className="absolute z-[70] top-full inset-x-0 w-full min-h-[340px] max-h-[70vh] grid grid-cols-[minmax(250px,24%)_minmax(0,1fr)] overflow-auto border border-[#E5EBF4] border-t-[3px] border-t-brand-primary rounded-b-[20px] bg-white shadow-mega">
      {/* ستون دسته‌های اصلی */}
      <div className="p-5 flex flex-col gap-1.5 text-white bg-gradient-to-br from-[#0D2E63] to-[#06439A]">
        <span className="px-2 pb-1.5 text-[10px] font-extrabold text-[#C3D8F6]">
          دسته‌های اصلی
        </span>
        {categories.map((cat, idx) => {
          const isActive = idx === activeIndex
          return (
            <button
              key={cat.id}
              type="button"
              onMouseEnter={() => setActiveIndex(idx)}
              onClick={() => setActiveIndex(idx)}
              className={`w-full min-h-[44px] px-2.5 rounded-[10px] grid grid-cols-[26px_minmax(0,1fr)_14px] items-center gap-2 text-right text-[11.5px] font-bold transition-all ${
                isActive
                  ? "bg-white text-brand-primary shadow-sm"
                  : "text-white/90 hover:bg-white/10"
              }`}
            >
              <span
                className={`w-6 h-6 grid place-items-center rounded-lg border text-[9px] font-extrabold ${
                  isActive
                    ? "border-[#DDE9F9] bg-[#F3F7FD] text-brand-primary"
                    : "border-white/25 text-[#D5E5FC]"
                }`}
              >
                {String(idx + 1).padStart(2, "0")}
              </span>
              <span className="truncate">{cat.name}</span>
              <ArrowLeftIcon className="w-3.5 h-3.5 opacity-75" />
            </button>
          )
        })}
      </div>

      {/* پنل جزئیات دسته فعال */}
      <div className="p-7 flex flex-col justify-between gap-5">
        <div>
          <div className="flex items-end justify-between gap-4 pb-4 border-b border-[#EDF1F6]">
            <div>
              <span className="text-[10.5px] font-extrabold text-brand-primary block">
                انتخاب سریع و آسان
              </span>
              <strong className="text-[22px] font-black text-brand-ink leading-snug">
                {activeCat.name}
              </strong>
              {activeCat.description && (
                <p className="text-[11.5px] text-[#718198] mt-0.5">{activeCat.description}</p>
              )}
            </div>
            <Link
              href={`/products?category=${encodeURIComponent(activeCat.slug)}`}
              onClick={onClose}
              className="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-brand-primary whitespace-nowrap"
            >
              <span>مشاهده همه</span>
              <ArrowLeftIcon className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="py-5 grid grid-cols-3 gap-4">
            {activeCat.children.length > 0 ? (
              activeCat.children.map((sub) => (
                <Link
                  key={sub.id}
                  href={`/products?category=${encodeURIComponent(sub.slug)}`}
                  onClick={onClose}
                  className="text-[12px] font-semibold text-[#607089] hover:text-brand-primary transition-colors"
                >
                  {sub.name}
                </Link>
              ))
            ) : (
              <Link
                href={`/products?category=${encodeURIComponent(activeCat.slug)}`}
                onClick={onClose}
                className="text-[12px] font-semibold text-[#607089] hover:text-brand-primary transition-colors"
              >
                مشاهده همه محصولات {activeCat.name}
              </Link>
            )}
          </div>
        </div>

        <Link
          href="/contact#partner-inquiry"
          onClick={onClose}
          className="p-3 rounded-xl border border-[#E4EDFB] bg-gradient-to-l from-brand-pale to-brand-soft flex items-center gap-3"
        >
          <span className="w-9 h-9 rounded-[10px] bg-white text-brand-primary grid place-items-center shrink-0">
            <HeadsetIcon className="w-[18px] h-[18px]" />
          </span>
          <span className="flex-1 min-w-0">
            <small className="block text-[9.5px] text-[#718198]">ویژه فروشگاه‌ها و همکاران</small>
            <strong className="text-[11.5px] font-extrabold text-brand-ink">
              برای سفارش عمده و لیست قیمت همکاری با ما در تماس باشید
            </strong>
          </span>
          <span className="inline-flex items-center gap-1 text-[10.5px] font-extrabold text-brand-primary whitespace-nowrap">
            مشاوره خرید
            <ArrowLeftIcon className="w-3.5 h-3.5" />
          </span>
        </Link>
      </div>
    </div>
  )
}
