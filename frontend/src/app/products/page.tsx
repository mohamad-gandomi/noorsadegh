"use client"

import React, { Suspense, useMemo, useState } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { SlidersHorizontal, X } from "lucide-react"
import { ChevronIcon, SearchIcon, TruckIcon } from "@/components/common/BrandIcons"
import { useCatalog } from "@/context/CatalogContext"
import { DesktopProductCard } from "@/components/product/DesktopProductCard"
import { MobileProductCard } from "@/components/product/MobileProductCard"
import { Breadcrumb } from "@/components/common/Breadcrumb"
import { PageHero } from "@/components/common/PageHero"
import { formatPrice, latinDigits } from "@/lib/utils"

function getProductBrand(specs: Array<{ label: string; value: string }>): string | null {
  const entry = specs.find((s) =>
    ["برند", "تولیدکننده", "brand"].includes(s.label.trim().toLowerCase())
  )
  return entry?.value?.trim() || null
}

function ProductsContent() {
  const searchParams = useSearchParams()
  const { products, categories, status, refresh } = useCatalog()
  const initialCategory = searchParams.get("category") || "all"
  const initialQuery = searchParams.get("q") || ""
  const initialSort = searchParams.get("sort")
  const initialSortValue =
    initialSort === "price_asc" || initialSort === "price-asc"
      ? "price-asc"
      : initialSort === "price_desc" || initialSort === "price-desc"
        ? "price-desc"
        : initialSort === "popular"
          ? "popular"
          : "default"

  const [category, setCategory] = useState(initialCategory)
  const [query, setQuery] = useState(initialQuery)
  const [sortBy, setSortBy] = useState<"default" | "popular" | "price-asc" | "price-desc">(
    initialSortValue
  )
  const [selectedBrands, setSelectedBrands] = useState<string[]>([])
  const [selectedPacks, setSelectedPacks] = useState<string[]>([])
  const [onlyStock, setOnlyStock] = useState(false)
  const [minPriceDraft, setMinPriceDraft] = useState("")
  const [maxPriceDraft, setMaxPriceDraft] = useState("")
  const [minPrice, setMinPrice] = useState<number | null>(null)
  const [maxPrice, setMaxPrice] = useState<number | null>(null)
  const [priceError, setPriceError] = useState("")
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)

  const allCategoriesFlat = useMemo(() => {
    const list: Array<{ id: string; slug: string; name: string; parentSlug?: string }> = []
    for (const root of categories) {
      list.push({ id: root.id, slug: root.slug, name: root.name })
      for (const child of root.children || []) {
        list.push({ id: child.id, slug: child.slug, name: child.name, parentSlug: root.slug })
      }
    }
    return list
  }, [categories])

  const categoryCounts = useMemo(() => {
    const counts = new Map<string, number>()
    for (const p of products) {
      counts.set(p.categorySlug, (counts.get(p.categorySlug) || 0) + 1)
    }
    for (const root of categories) {
      let total = counts.get(root.slug) || 0
      for (const child of root.children || []) {
        total += counts.get(child.slug) || 0
      }
      counts.set(root.slug, total)
    }
    return counts
  }, [products, categories])

  const activeCategorySlugs = useMemo(() => {
    if (category === "all") return null
    const root = categories.find((c) => c.slug === category)
    if (root) {
      return new Set([root.slug, ...(root.children || []).map((ch) => ch.slug)])
    }
    return new Set([category])
  }, [category, categories])

  const activeParentCategory = useMemo(() => {
    if (category === "all") return null
    return (
      categories.find(
        (c) => c.slug === category || (c.children || []).some((ch) => ch.slug === category)
      ) || null
    )
  }, [category, categories])

  const brandOptions = useMemo(() => {
    const set = new Set<string>()
    for (const p of products) {
      const brand = getProductBrand(p.specs)
      if (brand) set.add(brand)
    }
    return Array.from(set)
  }, [products])

  const packOptions = useMemo(() => {
    const set = new Set<string>()
    for (const p of products) {
      if (p.packLabel?.trim()) set.add(p.packLabel.trim())
    }
    return Array.from(set)
  }, [products])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    const list = products.filter((p) => {
      const price = p.salePrice ?? p.basePrice
      if (activeCategorySlugs && !activeCategorySlugs.has(p.categorySlug)) return false
      if (onlyStock && !p.inStock) return false
      if (minPrice !== null && price < minPrice) return false
      if (maxPrice !== null && price > maxPrice) return false
      if (selectedBrands.length > 0) {
        const brand = getProductBrand(p.specs)
        if (!brand || !selectedBrands.includes(brand)) return false
      }
      if (selectedPacks.length > 0) {
        if (!p.packLabel || !selectedPacks.includes(p.packLabel.trim())) return false
      }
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
    if (sortBy === "popular") {
      return [...list].sort(
        (a, b) => (b.discountPercent || 0) - (a.discountPercent || 0)
      )
    }
    return list
  }, [products, activeCategorySlugs, query, sortBy, onlyStock, minPrice, maxPrice, selectedBrands, selectedPacks])

  const activeCategoryName =
    category === "all"
      ? null
      : allCategoriesFlat.find((c) => c.slug === category)?.name || category

  const activeChips: Array<{ id: string; label: string; remove: () => void }> = []
  if (activeCategoryName) {
    activeChips.push({
      id: "cat",
      label: `دسته: ${activeCategoryName}`,
      remove: () => setCategory("all"),
    })
  }
  if (query.trim()) {
    activeChips.push({
      id: "q",
      label: `جست‌وجو: ${query.trim()}`,
      remove: () => setQuery(""),
    })
  }
  if (minPrice !== null) {
    activeChips.push({
      id: "min",
      label: `از ${formatPrice(minPrice)} تومان`,
      remove: () => {
        setMinPrice(null)
        setMinPriceDraft("")
      },
    })
  }
  if (maxPrice !== null) {
    activeChips.push({
      id: "max",
      label: `تا ${formatPrice(maxPrice)} تومان`,
      remove: () => {
        setMaxPrice(null)
        setMaxPriceDraft("")
      },
    })
  }
  for (const b of selectedBrands) {
    activeChips.push({
      id: `brand-${b}`,
      label: `برند: ${b}`,
      remove: () => setSelectedBrands((prev) => prev.filter((item) => item !== b)),
    })
  }
  for (const pk of selectedPacks) {
    activeChips.push({
      id: `pack-${pk}`,
      label: pk,
      remove: () => setSelectedPacks((prev) => prev.filter((item) => item !== pk)),
    })
  }
  if (onlyStock) {
    activeChips.push({
      id: "stock",
      label: "فقط موجود",
      remove: () => setOnlyStock(false),
    })
  }

  const closeMobileIfOpen = () => {
    // در موبایل کشوی فیلتر فقط با دکمه بستن یا «مشاهده محصولات» بسته می‌شود
  }

  const selectCategory = (slug: string) => {
    setCategory(slug)
    closeMobileIfOpen()
  }

  const resetAll = () => {
    setCategory("all")
    setQuery("")
    setSelectedBrands([])
    setSelectedPacks([])
    setOnlyStock(false)
    setMinPrice(null)
    setMaxPrice(null)
    setMinPriceDraft("")
    setMaxPriceDraft("")
    setPriceError("")
    setSortBy("default")
    closeMobileIfOpen()
  }

  const applyPrice = () => {
    const cleanMin = latinDigits(minPriceDraft).replace(/[^\d]/g, "")
    const cleanMax = latinDigits(maxPriceDraft).replace(/[^\d]/g, "")
    const minVal = cleanMin ? Number(cleanMin) : null
    const maxVal = cleanMax ? Number(cleanMax) : null
    if (minVal !== null && maxVal !== null && minVal > maxVal) {
      setPriceError("حداقل قیمت نباید از حداکثر قیمت بیشتر باشد.")
      return
    }
    setPriceError("")
    setMinPrice(minVal)
    setMaxPrice(maxVal)
    closeMobileIfOpen()
  }

  const toggleItem = (
    value: string,
    setter: React.Dispatch<React.SetStateAction<string[]>>
  ) => {
    setter((prev) =>
      prev.includes(value) ? prev.filter((item) => item !== value) : [...prev, value]
    )
    closeMobileIfOpen()
  }

  const filtersPanel = (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div>
          <span className="text-[10px] text-[#8291A6] block">انتخاب سریع</span>
          <h2 className="text-[15px] font-black text-brand-ink">فیلتر محصولات</h2>
        </div>
        {activeChips.length > 0 && (
          <button
            type="button"
            onClick={resetAll}
            className="px-2.5 py-1 rounded-[7px] border border-[#E5EBF3] text-[10px] font-bold text-[#6E7D92] hover:border-[#C8D9F0] hover:text-brand-primary hover:bg-[#F5F8FD] transition-colors"
          >
            پاک‌کردن همه
          </button>
        )}
      </div>

      {activeChips.length > 0 && (
        <div className="p-2.5 rounded-[11px] border border-[#E1EAF8] bg-[#F5F8FD] space-y-2">
          <div className="flex items-center justify-between text-[10px] text-[#667890] font-bold">
            <span>فیلترهای فعال</span>
            <span className="min-w-[19px] h-[19px] px-1 rounded-full bg-[#E3EDFC] text-brand-primary grid place-items-center text-[9.5px] font-extrabold tabular-nums">
              {activeChips.length.toLocaleString("fa-IR")}
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {activeChips.map((chip) => (
              <button
                key={chip.id}
                type="button"
                onClick={chip.remove}
                className="min-h-[26px] px-2 rounded-[7px] border border-[#DAE5F4] bg-white text-[#426086] text-[10px] font-semibold inline-flex items-center gap-1 hover:border-[#ADC6E8] hover:text-brand-primary"
              >
                <span className="max-w-[180px] truncate">{chip.label}</span>
                <X className="w-3 h-3 text-[#8292A8]" />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* جست‌وجو */}
      <div className="pt-2.5 border-t border-[#EDF1F6]">
        <div className="relative">
          <SearchIcon className="w-3.5 h-3.5 text-[#8492A7] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="نام یا کد کالا..."
            className="w-full h-9 pr-8 pl-2.5 rounded-lg border border-[#E1E7F0] bg-[#FAFBFD] text-[11px] outline-none focus:border-[#9BB9E2] focus:bg-white"
          />
        </div>
      </div>

      {/* دسته‌بندی‌ها */}
      <details open className="pt-2.5 border-t border-[#EDF1F6] group">
        <summary className="min-h-[26px] flex items-center justify-between text-[11.5px] font-extrabold text-[#334762] cursor-pointer list-none">
          <span>دسته‌بندی</span>
          <ChevronIcon className="w-3.5 h-3.5 text-[#8593A6] group-open:rotate-180 transition-transform" />
        </summary>
        <div className="pt-2 flex flex-col gap-1">
          <button
            type="button"
            onClick={() => selectCategory("all")}
            className={`w-full min-h-[34px] px-2.5 rounded-[9px] border flex items-center justify-between text-[11px] transition-colors ${
              category === "all"
                ? "border-[#E2EBF8] bg-[#F3F7FD] text-brand-primary font-extrabold"
                : "border-transparent text-[#708097] hover:bg-[#F7FAFE] hover:text-brand-primary"
            }`}
          >
            <span>همه محصولات</span>
            <span
              className={`min-w-[22px] px-1.5 py-0.5 rounded-full text-[9.5px] text-center tabular-nums ${
                category === "all"
                  ? "bg-[#DFEAFA] text-brand-primary"
                  : "bg-[#EEF2F7] text-[#8090A6]"
              }`}
            >
              {products.length.toLocaleString("fa-IR")}
            </span>
          </button>

          {categories.map((cat) => {
            const isParentActive = category === cat.slug
            const hasChildren = (cat.children || []).length > 0
            const isExpanded =
              hasChildren && activeParentCategory?.id === cat.id
            const count = categoryCounts.get(cat.slug) || 0
            return (
              <div key={cat.id} className="space-y-1">
                <button
                  type="button"
                  onClick={() => selectCategory(cat.slug)}
                  className={`w-full min-h-[34px] px-2.5 rounded-[9px] border flex items-center justify-between text-[11px] transition-colors ${
                    isParentActive || isExpanded
                      ? "border-[#E2EBF8] bg-[#F3F7FD] text-brand-primary font-extrabold"
                      : "border-transparent text-[#708097] hover:bg-[#F7FAFE] hover:text-brand-primary"
                  }`}
                >
                  <span className="truncate">{cat.name}</span>
                  <span
                    className={`min-w-[22px] px-1.5 py-0.5 rounded-full text-[9.5px] text-center tabular-nums ${
                      isParentActive || isExpanded
                        ? "bg-[#DFEAFA] text-brand-primary"
                        : "bg-[#EEF2F7] text-[#8090A6]"
                    }`}
                  >
                    {count.toLocaleString("fa-IR")}
                  </span>
                </button>

                {isExpanded && (
                  <div className="pr-3 mr-2 border-r-2 border-[#DCE8F8] flex flex-col gap-1">
                    {(cat.children || []).map((child) => {
                      const childActive = category === child.slug
                      const childCount = categoryCounts.get(child.slug) || 0
                      return (
                        <button
                          key={child.id}
                          type="button"
                          onClick={() => selectCategory(child.slug)}
                          className={`w-full min-h-[30px] px-2.5 rounded-lg flex items-center justify-between text-[10.5px] transition-colors ${
                            childActive
                              ? "bg-[#E7F0FD] text-brand-primary font-extrabold"
                              : "text-[#708097] hover:bg-[#F7FAFE] hover:text-brand-primary"
                          }`}
                        >
                          <span className="truncate">{child.name}</span>
                          <span className="min-w-[20px] px-1.5 py-0.5 rounded-full text-[9px] bg-[#EEF2F7] text-[#8090A6] tabular-nums">
                            {childCount.toLocaleString("fa-IR")}
                          </span>
                        </button>
                      )
                    })}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </details>

      {/* محدوده قیمت */}
      <details open className="pt-2.5 border-t border-[#EDF1F6] group">
        <summary className="min-h-[26px] flex items-center justify-between text-[11.5px] font-extrabold text-[#334762] cursor-pointer list-none">
          <span>محدوده قیمت همکاری</span>
          <ChevronIcon className="w-3.5 h-3.5 text-[#8593A6] group-open:rotate-180 transition-transform" />
        </summary>
        <div className="pt-2 space-y-2">
          <div className="grid grid-cols-2 gap-2">
            <label className="text-[10px] text-[#718198] space-y-1">
              <span>از</span>
              <div className="min-h-[36px] px-2 rounded-lg border border-[#E1E7F0] bg-white flex items-center gap-1 focus-within:border-[#9BB9E2]">
                <input
                  type="text"
                  inputMode="numeric"
                  value={minPriceDraft}
                  onChange={(e) => setMinPriceDraft(e.target.value)}
                  placeholder="مثلاً ۱۰۰۰۰۰"
                  className="w-full min-w-0 text-[10.5px] text-brand-ink outline-none bg-transparent"
                />
              </div>
            </label>
            <label className="text-[10px] text-[#718198] space-y-1">
              <span>تا</span>
              <div className="min-h-[36px] px-2 rounded-lg border border-[#E1E7F0] bg-white flex items-center gap-1 focus-within:border-[#9BB9E2]">
                <input
                  type="text"
                  inputMode="numeric"
                  value={maxPriceDraft}
                  onChange={(e) => setMaxPriceDraft(e.target.value)}
                  placeholder="مثلاً ۵۰۰۰۰۰"
                  className="w-full min-w-0 text-[10.5px] text-brand-ink outline-none bg-transparent"
                />
              </div>
            </label>
          </div>
          {priceError && <p className="text-[10px] text-rose-600">{priceError}</p>}
          <button
            type="button"
            onClick={applyPrice}
            className="w-full h-9 rounded-lg border border-[#D6E3F5] bg-[#F0F5FD] text-brand-primary text-[11px] font-extrabold hover:bg-brand-primary hover:text-white hover:border-brand-primary transition-colors"
          >
            اعمال محدوده قیمت
          </button>
        </div>
      </details>

      {/* برند */}
      {brandOptions.length > 0 && (
        <details open className="pt-2.5 border-t border-[#EDF1F6] group">
          <summary className="min-h-[26px] flex items-center justify-between text-[11.5px] font-extrabold text-[#334762] cursor-pointer list-none">
            <span>برند</span>
            <ChevronIcon className="w-3.5 h-3.5 text-[#8593A6] group-open:rotate-180 transition-transform" />
          </summary>
          <div className="pt-2 flex flex-col gap-1.5">
            {brandOptions.map((b) => (
              <label
                key={b}
                className="flex items-center gap-2 text-[11px] text-[#697A90] hover:text-brand-primary cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={selectedBrands.includes(b)}
                  onChange={() => toggleItem(b, setSelectedBrands)}
                  className="w-4 h-4 accent-brand-primary"
                />
                <span>{b}</span>
              </label>
            ))}
          </div>
        </details>
      )}

      {/* نوع فروش */}
      {packOptions.length > 0 && (
        <details open className="pt-2.5 border-t border-[#EDF1F6] group">
          <summary className="min-h-[26px] flex items-center justify-between text-[11.5px] font-extrabold text-[#334762] cursor-pointer list-none">
            <span>نوع فروش / بسته‌بندی</span>
            <ChevronIcon className="w-3.5 h-3.5 text-[#8593A6] group-open:rotate-180 transition-transform" />
          </summary>
          <div className="pt-2 flex flex-col gap-1.5">
            {packOptions.map((pk) => (
              <label
                key={pk}
                className="flex items-center gap-2 text-[11px] text-[#697A90] hover:text-brand-primary cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={selectedPacks.includes(pk)}
                  onChange={() => toggleItem(pk, setSelectedPacks)}
                  className="w-4 h-4 accent-brand-primary"
                />
                <span>{pk}</span>
              </label>
            ))}
          </div>
        </details>
      )}

      {/* موجودی */}
      <div className="pt-2.5 border-t border-[#EDF1F6]">
        <label className="flex items-center gap-2 text-[11px] font-bold text-[#5E7087] cursor-pointer">
          <input
            type="checkbox"
            checked={onlyStock}
            onChange={(e) => {
              setOnlyStock(e.target.checked)
              closeMobileIfOpen()
            }}
            className="w-4 h-4 accent-brand-primary"
          />
          <span>فقط کالاهای موجود</span>
        </label>
        <p className="mt-2 text-[9.5px] text-[#8B97A8] leading-6">
          قیمت و موجودی به‌صورت زنده از سامانه انبار و فروش نورصادق دریافت می‌شود.
        </p>
      </div>
    </div>
  )

  return (
    <div className="max-w-site mx-auto px-3.5 lg:px-6 pt-5 lg:pt-7 pb-10">
      <Breadcrumb items={[{ label: "خانه", href: "/" }, { label: "فروشگاه" }]} />

      <PageHero
        eyebrow="کاتالوگ آنلاین نورصادق"
        title="فروشگاه محصولات"
        description="انتخابی کامل از ظروف و لوازم کاربردی خانه و آشپزخانه، با قیمت همکاری و امکان ثبت سفارش آنلاین."
        stat={{
          value: products.length.toLocaleString("fa-IR"),
          label: "کالای فعال در کاتالوگ",
        }}
      />

      {/* دکمه فیلتر موبایل */}
      <div className="lg:hidden mb-3 flex items-center gap-2">
        <button
          type="button"
          onClick={() => setMobileFiltersOpen((v) => !v)}
          className="h-10 px-3.5 rounded-xl border border-brand-line bg-white text-xs font-extrabold text-brand-ink inline-flex items-center gap-1.5"
        >
          <SlidersHorizontal className="w-4 h-4 text-brand-primary" />
          <span>فیلترها</span>
          {activeChips.length > 0 && (
            <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-brand-primary text-white text-[9.5px] grid place-items-center tabular-nums">
              {activeChips.length.toLocaleString("fa-IR")}
            </span>
          )}
        </button>

        <div className="flex-1 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => setCategory("all")}
            className={`h-9 px-3 rounded-xl text-[11px] font-bold whitespace-nowrap ${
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
              className={`h-9 px-3 rounded-xl text-[11px] font-bold whitespace-nowrap ${
                category === cat.slug
                  ? "bg-brand-primary text-white"
                  : "bg-white border border-brand-line text-brand-ink"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {activeParentCategory && (activeParentCategory.children || []).length > 0 && (
        <div className="mb-3 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => selectCategory(activeParentCategory.slug)}
            className={`h-8 px-2.5 rounded-lg text-[10.5px] font-bold whitespace-nowrap ${
              category === activeParentCategory.slug
                ? "bg-[#E7F0FD] text-brand-primary border border-[#C6DCF9]"
                : "bg-white border border-brand-line text-[#5F728A]"
            }`}
          >
            همه {activeParentCategory.name}
          </button>
          {(activeParentCategory.children || []).map((child) => (
            <button
              key={child.id}
              type="button"
              onClick={() => selectCategory(child.slug)}
              className={`h-8 px-2.5 rounded-lg text-[10.5px] font-bold whitespace-nowrap ${
                category === child.slug
                  ? "bg-brand-primary text-white"
                  : "bg-white border border-brand-line text-brand-ink"
              }`}
            >
              {child.name}
            </button>
          ))}
        </div>
      )}

      {mobileFiltersOpen && (
        <div
          className="fixed inset-0 z-[120] lg:hidden bg-[#091D3E]/55 backdrop-blur-[2px] flex items-end justify-center"
          role="dialog"
          aria-modal="true"
          aria-label="فیلتر محصولات"
          onClick={() => setMobileFiltersOpen(false)}
        >
          <div
            className="w-full max-h-[86dvh] bg-white rounded-t-[24px] flex flex-col shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="pt-2.5 pb-1 flex justify-center shrink-0">
              <div className="w-11 h-1.5 rounded-full bg-[#DCE4F0]" />
            </div>
            <div className="px-4 pb-2.5 border-b border-[#EDF1F6] flex items-center justify-between shrink-0">
              <span className="text-sm font-black text-brand-ink">فیلتر محصولات</span>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="بستن فیلترها"
                className="w-8 h-8 rounded-lg border border-brand-line text-brand-muted grid place-items-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 overflow-y-auto flex-1">{filtersPanel}</div>
            <div className="p-3 border-t border-[#EDF1F6] bg-white shrink-0">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="w-full h-11 rounded-xl bg-brand-primary text-white text-xs font-extrabold"
              >
                مشاهده {filtered.length.toLocaleString("fa-IR")} محصول
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-[276px_minmax(0,1fr)] items-start gap-6">
        {/* سایدبار فیلتر دسکتاپ */}
        <aside className="hidden lg:block sticky top-[152px] max-h-[calc(100vh-170px)] overflow-y-auto p-4 rounded-[16px] border border-[#E1E8F2] bg-white shadow-[0_12px_32px_rgba(19,47,88,0.055)] [scrollbar-width:thin]">
          {filtersPanel}
        </aside>

        {/* نتایج فروشگاه */}
        <div className="min-w-0 space-y-4">
          <div className="min-h-[56px] px-3.5 py-2 rounded-[13px] border border-brand-line bg-white flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-[11px] font-bold text-[#6F7F95]">
              <label htmlFor="store-sort" className="hidden sm:inline whitespace-nowrap">
                مرتب‌سازی:
              </label>
              <div className="relative inline-flex items-center">
                <select
                  id="store-sort"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                  style={{ WebkitAppearance: "none", MozAppearance: "none", appearance: "none" }}
                  className="block min-w-[148px] sm:min-w-[172px] h-9 pr-3 pl-8 leading-9 rounded-[9px] border border-[#DDE5F0] bg-white text-[11px] font-bold text-brand-ink outline-none focus:border-[#92B4E1] cursor-pointer"
                >
                  <option value="default">جدیدترین</option>
                  <option value="popular">پیشنهادهای ویژه</option>
                  <option value="price-asc">ارزان‌ترین</option>
                  <option value="price-desc">گران‌ترین</option>
                </select>
                <ChevronIcon className="w-4 h-4 text-[#71839A] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            <span className="text-[11px] text-[#78869B] whitespace-nowrap tabular-nums">
              نمایش{" "}
              <strong className="text-brand-ink font-black text-[12.5px]">
                {filtered.length.toLocaleString("fa-IR")}
              </strong>{" "}
              محصول
            </span>
          </div>

          {status === "error" ? (
            <div className="p-8 rounded-2xl border border-dashed border-rose-200 bg-rose-50/50 text-center space-y-3">
              <p className="text-sm font-bold text-rose-700">
                دریافت اطلاعات محصولات از سرور انجام نشد.
              </p>
              <button
                type="button"
                onClick={() => void refresh()}
                className="h-9 px-4 rounded-xl bg-brand-primary text-white text-xs font-extrabold"
              >
                تلاش مجدد
              </button>
            </div>
          ) : status === "loading" ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[0, 1, 2, 3, 4, 5].map((idx) => (
                <div
                  key={idx}
                  className="h-[380px] rounded-card border border-brand-line bg-brand-pale/60 animate-pulse"
                />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="p-10 rounded-2xl border border-dashed border-[#C7D8F1] bg-brand-pale text-center space-y-2.5">
              <strong className="block text-brand-ink text-base font-black">
                محصولی با این فیلتر پیدا نشد
              </strong>
              <p className="text-xs text-brand-muted">
                فیلترها یا عبارت جست‌وجو را تغییر دهید تا همه محصولات را ببینید.
              </p>
              <button
                type="button"
                onClick={resetAll}
                className="h-10 px-5 rounded-xl bg-brand-primary text-white text-xs font-extrabold"
              >
                نمایش همه محصولات
              </button>
            </div>
          ) : (
            <>
              <div className="hidden lg:grid grid-cols-3 gap-4">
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

          {/* بنر اطلاع‌رسانی پایین فروشگاه مطابق طرح ورسل */}
          <div className="p-3.5 rounded-xl border border-[#DCE8F8] bg-[#F4F8FF] text-[#526780] text-[11px] leading-7 flex items-start gap-2.5">
            <TruckIcon className="w-[18px] h-[18px] text-brand-primary shrink-0 mt-0.5" />
            <span>
              برای خرید عمده، هماهنگی بسته‌بندی و دریافت لیست قیمت همکاری، از بخش{" "}
              <Link href="/contact#partner-inquiry" className="text-brand-primary font-extrabold hover:underline">
                درخواست همکاری
              </Link>{" "}
              با تیم فروش نورصادق در تماس باشید.
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function ProductsPage() {
  return (
    <Suspense
      fallback={
        <div className="p-10 text-center text-xs text-brand-muted">
          در حال بارگذاری فروشگاه...
        </div>
      }
    >
      <ProductsContent />
    </Suspense>
  )
}
