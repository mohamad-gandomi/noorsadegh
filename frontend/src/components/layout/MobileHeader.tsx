"use client"

import React, { useEffect, useMemo, useRef, useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { ChevronDown, PhoneCall, Search, User, X } from "lucide-react"
import { useAuth } from "@/context/AuthContext"
import { useCatalog } from "@/context/CatalogContext"
import { formatPrice } from "@/lib/utils"

export function MobileHeader() {
  const router = useRouter()
  const { isLoggedIn, selectedAddress } = useAuth()
  const { products } = useCatalog()
  const [query, setQuery] = useState("")
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return []
    return products
      .filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          p.categoryLabel.toLowerCase().includes(q)
      )
      .slice(0, 8)
  }, [query, products])

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener("mousedown", onClickOutside)
    return () => document.removeEventListener("mousedown", onClickOutside)
  }, [])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setOpen(false)
    const q = query.trim()
    router.push(q ? `/products?q=${encodeURIComponent(q)}` : "/products")
  }

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-brand-line px-3.5 pt-2.5 pb-2.5 space-y-2.5">
      {/* ردیف بالا: برند/نشانی و دکمه‌های سریع (الگوی مینی‌باتل) */}
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => router.push(isLoggedIn ? "/account" : "/auth/login?redirect=/")}
          className="flex items-center gap-1.5 text-right min-w-0"
        >
          <span className="w-2 h-2 rounded-full bg-brand-primary shrink-0" />
          <span className="text-[11px] text-brand-muted shrink-0">ارسال به:</span>
          <span className="text-[12px] font-extrabold text-brand-ink truncate max-w-[135px]">
            {isLoggedIn ? selectedAddress?.title || "انتخاب نشانی" : "نشانی من"}
          </span>
          <ChevronDown className="w-3.5 h-3.5 text-brand-muted shrink-0" />
        </button>

        <div className="flex items-center gap-1.5 shrink-0">
          <Link
            href="/contact"
            aria-label="تماس با ما"
            className="w-9 h-9 rounded-xl border border-brand-line bg-brand-pale text-brand-primary grid place-items-center"
          >
            <PhoneCall className="w-4 h-4" />
          </Link>
          <Link
            href={isLoggedIn ? "/account" : "/auth/login"}
            aria-label="حساب کاربری"
            className="w-9 h-9 rounded-xl border border-brand-line bg-brand-pale text-brand-primary grid place-items-center"
          >
            <User className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* جست‌وجوی آنی موبایل */}
      <div ref={containerRef} className="relative">
        <form onSubmit={handleSubmit} className="relative">
          <input
            type="search"
            value={query}
            onFocus={() => {
              if (query.trim()) setOpen(true)
            }}
            onChange={(e) => {
              setQuery(e.target.value)
              setOpen(e.target.value.trim().length > 0)
            }}
            placeholder="جست‌وجو در لوازم آشپزخانه، کد محصول..."
            className="w-full h-10 pr-3.5 pl-9 text-[12px] bg-brand-pale text-brand-ink rounded-xl border border-brand-line focus:bg-white focus:border-brand-primary outline-none transition-all placeholder:text-[#9AA5B5]"
          />
          {query ? (
            <button
              type="button"
              onClick={() => {
                setQuery("")
                setOpen(false)
              }}
              aria-label="پاک کردن"
              className="absolute left-2.5 top-1/2 -translate-y-1/2 text-brand-muted p-1"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          ) : (
            <Search className="w-4 h-4 text-brand-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          )}
        </form>

        {open && query.trim() && (
          <div className="absolute top-full inset-x-0 mt-1.5 z-50 bg-white rounded-2xl border border-brand-line shadow-mega p-2 max-h-[340px] overflow-y-auto space-y-1">
            <div className="flex items-center justify-between px-2 py-1 border-b border-brand-line/70 text-[11px] text-brand-muted font-bold">
              <span>نتایج ({results.length.toLocaleString("fa-IR")})</span>
              <button type="button" onClick={() => setOpen(false)} className="text-brand-primary">
                بستن
              </button>
            </div>
            {results.length === 0 ? (
              <p className="p-4 text-center text-xs text-brand-muted">محصولی یافت نشد.</p>
            ) : (
              results.map((p) => (
                <Link
                  key={p.id}
                  href={`/products/${encodeURIComponent(p.slug)}`}
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-2.5 p-2 rounded-xl hover:bg-brand-pale transition-colors"
                >
                  <div className="relative w-11 h-11 rounded-lg bg-brand-soft overflow-hidden shrink-0">
                    <Image src={p.image} alt={p.title} fill sizes="44px" className="object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[12px] font-bold text-brand-ink truncate">{p.title}</p>
                    <p className="text-[10px] text-brand-muted">{p.sku}</p>
                  </div>
                  <span className="text-[11px] font-extrabold text-brand-primary shrink-0 tabular-nums">
                    {formatPrice(p.salePrice ?? p.basePrice)} ت
                  </span>
                </Link>
              ))
            )}
          </div>
        )}
      </div>
    </header>
  )
}
