"use client"

import React, { useEffect, useMemo, useRef, useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { ChevronDown, PhoneCall, ScanLine, Search, User, X } from "lucide-react"
import { useAuth } from "@/context/AuthContext"
import { useCatalog } from "@/context/CatalogContext"
import { QrScannerModal } from "@/components/common/QrScannerModal"
import { formatPrice, isValidIranMobile, latinDigits, normalizePhone } from "@/lib/utils"

export function MobileHeader() {
  const router = useRouter()
  const { isLoggedIn, user, addresses, selectedAddress, selectAddress, addAddress } = useAuth()
  const { products } = useCatalog()
  const [query, setQuery] = useState("")
  const [open, setOpen] = useState(false)
  const [scannerOpen, setScannerOpen] = useState(false)
  const [addrSheetOpen, setAddrSheetOpen] = useState(false)
  const [addingAddr, setAddingAddr] = useState(false)
  const [addrTitle, setAddrTitle] = useState("")
  const [addrRecipient, setAddrRecipient] = useState("")
  const [addrPhone, setAddrPhone] = useState("")
  const [addrProvince, setAddrProvince] = useState("")
  const [addrCity, setAddrCity] = useState("")
  const [addrStreet, setAddrStreet] = useState("")
  const [addrPostalCode, setAddrPostalCode] = useState("")
  const [addrBusy, setAddrBusy] = useState(false)
  const [addrError, setAddrError] = useState("")
  const containerRef = useRef<HTMLDivElement>(null)

  const handleSaveAddr = async () => {
    setAddrError("")
    const recipient = (addrRecipient.trim() || `${user?.firstName || ""} ${user?.lastName || ""}`).trim()
    const cleanPhone = normalizePhone(addrPhone.trim() || user?.phone || "")
    if (!addrTitle.trim() || !addrProvince.trim() || !addrCity.trim() || !addrStreet.trim()) {
      setAddrError("عنوان، استان، شهر و نشانی کامل را وارد کنید.")
      return
    }
    if (!isValidIranMobile(cleanPhone)) {
      setAddrError("شماره تماس گیرنده معتبر ۱۱ رقمی (با ۰۹) وارد کنید.")
      return
    }
    setAddrBusy(true)
    try {
      await addAddress({
        title: addrTitle.trim(),
        recipientName: recipient,
        recipientPhone: cleanPhone,
        province: addrProvince.trim(),
        city: addrCity.trim(),
        street: addrStreet.trim(),
        postalCode: latinDigits(addrPostalCode.trim()) || "",
        isDefault: true,
      })
      setAddrTitle("")
      setAddrRecipient("")
      setAddrPhone("")
      setAddrProvince("")
      setAddrCity("")
      setAddrStreet("")
      setAddrPostalCode("")
      setAddingAddr(false)
      setAddrSheetOpen(false)
    } catch (err) {
      setAddrError(err instanceof Error ? err.message : "ذخیره نشانی انجام نشد.")
    } finally {
      setAddrBusy(false)
    }
  }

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
          onClick={() => {
            if (!isLoggedIn) {
              router.push("/auth/login?redirect=/")
              return
            }
            setAddrSheetOpen(true)
            setAddingAddr(addresses.length === 0)
            setAddrError("")
          }}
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

      {/* جست‌وجوی آنی موبایل + اسکنر QR */}
      <div ref={containerRef} className="relative">
        <div className="flex items-center gap-2">
          <form onSubmit={handleSubmit} className="relative flex-1 min-w-0">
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

          <button
            type="button"
            onClick={() => {
              setOpen(false)
              setScannerOpen(true)
            }}
            aria-label="اسکن QR کد محصول"
            title="اسکن QR کد"
            className="w-10 h-10 rounded-xl border border-brand-line bg-brand-pale text-brand-primary hover:bg-brand-soft active:scale-95 transition-all grid place-items-center shrink-0"
          >
            <ScanLine className="w-5 h-5" />
          </button>
        </div>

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

      {addrSheetOpen && isLoggedIn && (
        <div
          className="fixed inset-0 z-[120] bg-[#091D3E]/55 backdrop-blur-[2px] flex items-end justify-center"
          role="dialog"
          aria-modal="true"
          aria-label="انتخاب یا افزودن نشانی"
          onClick={() => {
            setAddrSheetOpen(false)
            setAddingAddr(false)
            setAddrError("")
          }}
        >
          <div
            className="w-full max-h-[85dvh] bg-white rounded-t-[24px] flex flex-col shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="pt-2.5 pb-1 flex justify-center shrink-0">
              <div className="w-11 h-1.5 rounded-full bg-[#DCE4F0]" />
            </div>
            <div className="px-4 pb-2.5 border-b border-[#EDF1F6] flex items-center justify-between shrink-0">
              <span className="text-sm font-black text-brand-ink">
                {addingAddr ? "افزودن نشانی جدید" : "انتخاب نشانی ارسال"}
              </span>
              <button
                type="button"
                onClick={() => {
                  setAddrSheetOpen(false)
                  setAddingAddr(false)
                  setAddrError("")
                }}
                aria-label="بستن"
                className="w-8 h-8 rounded-lg border border-brand-line text-brand-muted grid place-items-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 overflow-y-auto flex-1 space-y-2.5">
              {!addingAddr && addresses.length > 0 ? (
                <>
                  {addresses.map((addr) => {
                    const active = selectedAddress?.id === addr.id
                    return (
                      <button
                        key={addr.id}
                        type="button"
                        onClick={() => {
                          selectAddress(addr.id)
                          setAddrSheetOpen(false)
                        }}
                        className={`w-full text-right p-3 rounded-xl border text-xs space-y-0.5 transition-colors ${
                          active
                            ? "border-brand-primary bg-brand-pale/60 ring-1 ring-brand-primary/20"
                            : "border-brand-line bg-white hover:border-[#ADC6E8]"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <strong className="text-brand-ink">{addr.title}</strong>
                          {active && (
                            <span className="text-[10px] font-bold text-brand-primary">
                              انتخاب‌شده
                            </span>
                          )}
                        </div>
                        <p className="text-[#667890] leading-6">
                          {addr.province}، {addr.city}، {addr.street}
                        </p>
                      </button>
                    )
                  })}
                  <button
                    type="button"
                    onClick={() => {
                      setAddingAddr(true)
                      setAddrError("")
                    }}
                    className="w-full h-10 rounded-xl border border-dashed border-[#9BB9E2] bg-white text-xs font-extrabold text-brand-primary hover:bg-[#F3F7FD]"
                  >
                    + افزودن نشانی جدید
                  </button>
                </>
              ) : (
                <div className="space-y-2.5">
                  {addrError && (
                    <p className="text-[11px] text-rose-600 bg-rose-50 border border-rose-200 rounded-lg px-2.5 py-1.5">
                      {addrError}
                    </p>
                  )}
                  <input
                    value={addrTitle}
                    onChange={(e) => setAddrTitle(e.target.value)}
                    placeholder="عنوان (مثلاً منزل یا فروشگاه) *"
                    className="w-full h-10 px-3 rounded-[9px] border border-[#E1E7F0] bg-white text-xs outline-none focus:border-[#9BB9E2]"
                  />
                  <input
                    value={addrRecipient}
                    onChange={(e) => setAddrRecipient(e.target.value)}
                    placeholder={`نام گیرنده (${`${user?.firstName || ""} ${user?.lastName || ""}`.trim()})`}
                    className="w-full h-10 px-3 rounded-[9px] border border-[#E1E7F0] bg-white text-xs outline-none focus:border-[#9BB9E2]"
                  />
                  <input
                    dir="ltr"
                    inputMode="tel"
                    value={addrPhone}
                    onChange={(e) => setAddrPhone(e.target.value)}
                    placeholder={`شماره تماس (${user?.phone || "09..."})`}
                    className="w-full h-10 px-3 rounded-[9px] border border-[#E1E7F0] bg-white text-xs text-left outline-none focus:border-[#9BB9E2]"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      value={addrProvince}
                      onChange={(e) => setAddrProvince(e.target.value)}
                      placeholder="استان *"
                      className="w-full h-10 px-3 rounded-[9px] border border-[#E1E7F0] bg-white text-xs outline-none focus:border-[#9BB9E2]"
                    />
                    <input
                      value={addrCity}
                      onChange={(e) => setAddrCity(e.target.value)}
                      placeholder="شهر *"
                      className="w-full h-10 px-3 rounded-[9px] border border-[#E1E7F0] bg-white text-xs outline-none focus:border-[#9BB9E2]"
                    />
                  </div>
                  <input
                    dir="ltr"
                    inputMode="numeric"
                    value={addrPostalCode}
                    onChange={(e) => setAddrPostalCode(e.target.value)}
                    placeholder="کد پستی (اختیاری)"
                    className="w-full h-10 px-3 rounded-[9px] border border-[#E1E7F0] bg-white text-xs text-left outline-none focus:border-[#9BB9E2]"
                  />
                  <textarea
                    rows={2}
                    value={addrStreet}
                    onChange={(e) => setAddrStreet(e.target.value)}
                    placeholder="نشانی کامل *"
                    className="w-full p-3 rounded-[9px] border border-[#E1E7F0] bg-white text-xs outline-none focus:border-[#9BB9E2]"
                  />
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      disabled={addrBusy}
                      onClick={handleSaveAddr}
                      className="flex-1 h-10 rounded-xl bg-brand-primary text-white text-xs font-extrabold disabled:opacity-50"
                    >
                      {addrBusy ? "در حال ذخیره..." : "ذخیره و انتخاب نشانی"}
                    </button>
                    {addresses.length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setAddingAddr(false)
                          setAddrError("")
                        }}
                        className="h-10 px-3.5 rounded-xl border border-brand-line bg-white text-xs font-bold text-[#5F6F86]"
                      >
                        بازگشت
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      <QrScannerModal open={scannerOpen} onClose={() => setScannerOpen(false)} />
    </header>
  )
}
