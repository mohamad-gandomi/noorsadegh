"use client"

import React, { useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { useRouter, usePathname } from "next/navigation"
import {
  CartIcon,
  ChevronIcon,
  SearchIcon,
  ShieldIcon,
  TruckIcon,
  UserIcon,
} from "@/components/common/BrandIcons"
import { useCart } from "@/context/CartContext"
import { useAuth } from "@/context/AuthContext"
import { DesktopMegaMenu } from "@/components/layout/DesktopMegaMenu"

export function DesktopHeader() {
  const router = useRouter()
  const pathname = usePathname()
  const { totalQuantity } = useCart()
  const { isLoggedIn, user } = useAuth()
  const [query, setQuery] = useState("")
  const [megaOpen, setMegaOpen] = useState(false)

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    const q = query.trim()
    router.push(q ? `/products?q=${encodeURIComponent(q)}` : "/products")
  }

  return (
    <>
      {/* نوار اطلاع‌رسانی بالایی */}
      <div className="bg-brand-deep text-white/[0.91] text-[12.3px]">
        <div className="w-[min(100%-48px,1240px)] mx-auto min-h-[34px] flex items-center justify-between gap-[20px]">
          <p className="flex items-center gap-[8px] m-0">
            <TruckIcon className="w-[15px] h-[15px] text-[#8AB8FF]" />
            تولید و پخش لوازم ریز آشپزخانه با ارسال به سراسر ایران
          </p>
          <Link href="/contact" className="text-[#BBD4FA] hover:text-white transition-colors">
            پاسخ‌گوی شما هستیم <span className="text-white/55 mr-1">شنبه تا پنجشنبه، ۹ تا ۱۷</span>
          </Link>
        </div>
      </div>

      {/* هدر اصلی چسبان */}
      <header className="sticky top-0 z-50 bg-white/[0.97] backdrop-blur-[16px] shadow-[0_7px_22px_rgba(15,36,68,0.035)]">
        <div className="w-[min(100%-48px,1240px)] mx-auto min-h-[88px] grid grid-cols-[206px_minmax(260px,1fr)_315px] items-center gap-[28px]">
          <Link href="/" className="inline-flex items-center gap-[10px] min-w-0">
            <span className="w-[76px] h-[43px] relative shrink-0">
              <Image
                src="/images/logo22.png"
                alt="لوگوی نورصادق"
                fill
                sizes="76px"
                className="object-contain"
                priority
              />
            </span>
            <span className="flex flex-col leading-[1.35] min-w-0 max-w-[150px]">
              <strong className="text-brand-primary text-[21.3px] font-black tracking-[-0.5px] whitespace-nowrap">
                نورصادق
              </strong>
              <small className="text-brand-muted text-[9px] font-medium leading-[1.4] mt-[3px]">
                تولید و پخش لوازم ریز آشپزخانه
              </small>
            </span>
          </Link>

          <form
            onSubmit={handleSearch}
            role="search"
            className="w-full h-[46px] pr-3.5 pl-1.5 flex items-center gap-2.5 rounded-xl border border-[#E5EAF2] bg-[#F8FAFD] focus-within:border-[#93B7EC] focus-within:bg-white focus-within:shadow-[0_0_0_4px_rgba(0,71,171,0.07)] transition-all"
          >
            <SearchIcon className="w-[18px] h-[18px] text-[#8492A7] shrink-0" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="جست‌وجوی محصول، کد یا دسته‌بندی..."
              className="flex-1 min-w-0 bg-transparent text-[13px] text-brand-ink placeholder:text-[#9AA5B5] outline-none"
            />
            <button
              type="submit"
              className="h-9 px-4 rounded-[10px] text-white text-xs font-extrabold bg-gradient-to-l from-brand-primary-light to-brand-primary hover:from-[#06499F] hover:to-brand-primary-hover shadow-[0_4px_10px_rgba(0,71,171,0.16)] transition-all"
            >
              جست‌وجو
            </button>
          </form>

          <div className="flex items-center justify-end gap-4">
            <Link
              href={isLoggedIn ? "/account" : "/auth/login"}
              className="inline-flex items-center gap-2 text-brand-ink hover:text-brand-primary transition-colors"
            >
              <span className="w-9 h-9 rounded-[10px] bg-[#EEF4FF] text-brand-primary grid place-items-center shrink-0">
                <UserIcon className="w-[17px] h-[17px]" />
              </span>
              <span className="flex flex-col leading-snug whitespace-nowrap">
                <strong className="text-[11.5px] font-extrabold">
                  {isLoggedIn ? user?.firstName || "حساب من" : "ورود به حساب"}
                </strong>
                <small className="text-[10px] text-[#93A0B2]">
                  {isLoggedIn ? "پنل مشتری" : "حساب همکاران"}
                </small>
              </span>
            </Link>

            <Link
              href="/cart"
              className="inline-flex items-center gap-2 text-brand-primary text-[11.5px] font-extrabold whitespace-nowrap"
            >
              <span className="relative w-10 h-10 rounded-xl bg-brand-primary text-white grid place-items-center">
                <CartIcon className="w-[19px] h-[19px]" />
                <span className="absolute -top-1.5 -right-1.5 min-w-[19px] h-[19px] px-1 rounded-full bg-brand-warm text-brand-deep border-2 border-white text-[10px] font-black grid place-items-center leading-none tabular-nums shadow-sm">
                  {totalQuantity.toLocaleString("fa-IR")}
                </span>
              </span>
              <span>سبد خرید</span>
            </Link>
          </div>
        </div>

        {/* منوی اصلی و مگامنو */}
        <nav
          className="relative border-t border-[#F1F3F7]"
          aria-label="منوی اصلی"
          onMouseLeave={() => setMegaOpen(false)}
        >
          <div className="max-w-site mx-auto px-6 min-h-[46px] flex items-center justify-between gap-4">
            <div className="flex items-center gap-6">
              <Link
                href="/"
                className={`text-[12.5px] transition-colors ${
                  pathname === "/" ? "text-brand-primary font-extrabold" : "text-[#626F81] font-semibold hover:text-brand-primary"
                }`}
              >
                خانه
              </Link>
              <Link
                href="/products"
                className={`text-[12.5px] transition-colors ${
                  pathname === "/products" ? "text-brand-primary font-extrabold" : "text-[#626F81] font-semibold hover:text-brand-primary"
                }`}
              >
                فروشگاه
              </Link>

              <button
                type="button"
                aria-haspopup="true"
                aria-expanded={megaOpen}
                onMouseEnter={() => setMegaOpen(true)}
                onClick={() => setMegaOpen((prev) => !prev)}
                className={`inline-flex items-center gap-1 text-[12.5px] transition-colors ${
                  megaOpen ? "text-brand-primary font-extrabold" : "text-[#626F81] font-semibold hover:text-brand-primary"
                }`}
              >
                <span>دسته‌بندی محصولات</span>
                <ChevronIcon className={`w-3.5 h-3.5 transition-transform ${megaOpen ? "rotate-180" : ""}`} />
              </button>

              <Link
                href="/products?sort=popular"
                className="text-[12.3px] text-[#626F81] font-semibold hover:text-brand-primary transition-colors whitespace-nowrap"
              >
                پرفروش‌ترین‌ها
              </Link>

              <Link
                href="/contact#partner-inquiry"
                className={`text-[12.5px] transition-colors ${
                  pathname === "/contact" ? "text-[#626F81] font-semibold hover:text-brand-primary" : "text-[#626F81] font-semibold hover:text-brand-primary"
                }`}
              >
                درخواست همکاری
              </Link>
              <Link
                href="/blog"
                className={`text-[12.5px] transition-colors ${
                  pathname?.startsWith("/blog") ? "text-brand-primary font-extrabold" : "text-[#626F81] font-semibold hover:text-brand-primary"
                }`}
              >
                مجله نورصادق
              </Link>
              <Link
                href="/contact"
                className={`text-[12.5px] transition-colors ${
                  pathname === "/contact" ? "text-brand-primary font-extrabold" : "text-[#626F81] font-semibold hover:text-brand-primary"
                }`}
              >
                تماس با ما
              </Link>
            </div>

            <span className="inline-flex items-center gap-1.5 text-[11px] text-[#6C7D94]">
              <ShieldIcon className="w-4 h-4 text-brand-primary" />
              خرید مستقیم از پخش
            </span>
          </div>

          {megaOpen && <DesktopMegaMenu onClose={() => setMegaOpen(false)} />}
        </nav>
      </header>
    </>
  )
}
