"use client"

import React, { Suspense, useMemo, useState } from "react"
import { useSearchParams } from "next/navigation"
import { Search, SlidersHorizontal } from "lucide-react"
import { useCatalog } from "@/context/CatalogContext"
import { DesktopProductCard } from "@/components/product/DesktopProductCard"
import { MobileProductCard } from "@/components/product/MobileProductCard"

function ProductsContent() {
  const searchParams = useSearchParams()
  const { products, categories, status, refresh } = useCatalog()
  const initialCategory = searchParams.get("category") || "all"
  const initialQuery = searchParams.get("q") || ""

  const [category, setCategory] = useState(initialCategory)
  const [query, setQuery] = useState(initialQuery)
  const [sortBy, setSortBy] = useState<"default" | "price-asc" | "price-desc">("default")
  const [onlyStock, setOnlyStock] = useState(false)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    const list = products.filter((p) => {
      if (category !== "all" && p.categorySlug !== category) return false
      if (onlyStock && !p.inStock) return false
      if (
        q &&
        !p.title.toLowerCase().includes(q) &&
        !p.sku.toLowerCase().includes(q) &&
        !p.categoryLabel.toLowerCase().includes(q)
      ) {
        return false
      }
      return true
    })
    if (sortBy === "price-asc") {
      return [...list].sort((a, b) => (a.salePrice ?? a.basePrice) - (b.salePrice ?? b.basePrice))
    }
    if (sortBy === "price-desc") {
      return [...list].sort((a, b) => (b.salePrice ?? b.basePrice) - (a.salePrice ?? a.basePrice))
    }
    return list
  }, [products, category, query, sortBy, onlyStock])

  return (
    <div className="max-w-site mx-auto px-3.5 lg:px-6 pt-4 lg:pt-8 space-y-5">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3">
        <div>
          <span className="text-[11px] font-extrabold text-brand-primary block">کاتالوگ نورصادق</span>
          <h1 className="text-[20px] lg:text-[26px] font-black text-brand-ink">فروشگاه محصولات</h1>
        </div>
        <span className="text-xs text-brand-muted tabular-nums">
          نمایش {filtered.length.toLocaleString("fa-IR")} محصول
        </span>
      </div>

      {/* فیلترها */}
      <div className="p-3 lg:p-4 rounded-2xl border border-brand-line bg-brand-pale/60 flex flex-col lg:flex-row items-stretch lg:items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-brand-muted absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="جست‌وجوی نام یا کد محصول..."
            className="w-full h-10 pr-9 pl-3 rounded-xl border border-brand-line bg-white text-xs outline-none focus:border-brand-primary"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => setCategory("all")}
            className={`h-9 px-3 rounded-xl text-[11px] font-bold whitespace-nowrap transition-colors ${
              category === "all"
                ? "bg-brand-primary text-white"
                : "bg-white border border-brand-line text-brand-ink"
            }`}
          >
            همه
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategory(cat.slug)}
              className={`h-9 px-3 rounded-xl text-[11px] font-bold whitespace-nowrap transition-colors ${
                category === cat.slug
                  ? "bg-brand-primary text-white"
                  : "bg-white border border-brand-line text-brand-ink"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <SlidersHorizontal className="w-4 h-4 text-brand-muted hidden lg:block" />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="h-9 px-2.5 rounded-xl border border-brand-line bg-white text-[11px] font-bold outline-none focus:border-brand-primary"
          >
            <option value="default">جدیدترین</option>
            <option value="price-asc">ارزان‌ترین</option>
            <option value="price-desc">گران‌ترین</option>
          </select>
          <label className="inline-flex items-center gap-1.5 h-9 px-2.5 rounded-xl border border-brand-line bg-white text-[11px] font-bold cursor-pointer whitespace-nowrap">
            <input
              type="checkbox"
              checked={onlyStock}
              onChange={(e) => setOnlyStock(e.target.checked)}
              className="accent-brand-primary"
            />
            فقط موجود
          </label>
        </div>
      </div>

      {status === "error" ? (
        <div className="p-8 rounded-2xl border border-dashed border-rose-200 bg-rose-50/50 text-center space-y-3">
          <p className="text-sm font-bold text-rose-700">دریافت اطلاعات محصولات از سرور انجام نشد.</p>
          <button
            type="button"
            onClick={() => void refresh()}
            className="h-9 px-4 rounded-xl bg-brand-primary text-white text-xs font-extrabold"
          >
            تلاش مجدد
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="p-10 rounded-2xl border border-dashed border-brand-line bg-brand-pale text-center space-y-2">
          <strong className="block text-brand-primary text-sm">
            {status === "loading" ? "در حال دریافت محصولات..." : "محصولی با این فیلتر پیدا نشد"}
          </strong>
          {status !== "loading" && (
            <button
              type="button"
              onClick={() => {
                setCategory("all")
                setQuery("")
                setOnlyStock(false)
              }}
              className="h-9 px-4 rounded-xl bg-brand-primary text-white text-xs font-bold"
            >
              نمایش همه محصولات
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="hidden lg:grid grid-cols-4 gap-4">
            {filtered.map((p) => (
              <DesktopProductCard key={p.id} product={p} />
            ))}
          </div>
          <div className="lg:hidden space-y-2.5">
            {filtered.map((p) => (
              <MobileProductCard key={p.id} product={p} />
            ))}
          </div>
        </>
      )}
    </div>
  )
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center text-xs text-brand-muted">در حال بارگذاری فروشگاه...</div>}>
      <ProductsContent />
    </Suspense>
  )
}
