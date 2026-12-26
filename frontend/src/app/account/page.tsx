"use client"

import React, { useState } from "react"
import Link from "next/link"
import { LogOut, MapPin, Plus, Trash2, User } from "lucide-react"
import { toast } from "sonner"
import { useAuth } from "@/context/AuthContext"

export default function AccountPage() {
  const {
    isLoggedIn,
    isReady,
    user,
    addresses,
    selectedAddress,
    selectAddress,
    addAddress,
    deleteAddress,
    logout,
  } = useAuth()

  const [showForm, setShowForm] = useState(false)
  const [title, setTitle] = useState("")
  const [province, setProvince] = useState("")
  const [city, setCity] = useState("")
  const [street, setStreet] = useState("")
  const [postalCode, setPostalCode] = useState("")

  if (!isReady) {
    return <div className="p-10 text-center text-xs text-brand-muted">در حال بارگذاری...</div>
  }

  if (!isLoggedIn || !user) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center space-y-4">
        <div className="w-14 h-14 rounded-2xl bg-brand-soft text-brand-primary grid place-items-center mx-auto">
          <User className="w-7 h-7" />
        </div>
        <h1 className="text-lg font-black text-brand-ink">حساب کاربری همکاران</h1>
        <p className="text-xs text-brand-muted">
          برای مشاهده سفارش‌ها و مدیریت نشانی‌ها، وارد حساب خود شوید.
        </p>
        <Link
          href="/auth/login?redirect=/account"
          className="inline-flex h-11 px-6 items-center rounded-xl bg-brand-primary text-white text-sm font-extrabold"
        >
          ورود با شماره موبایل
        </Link>
      </div>
    )
  }

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await addAddress({
        title: title || "نشانی جدید",
        province,
        city,
        street,
        postalCode,
        recipientName: `${user.firstName} ${user.lastName}`.trim() || "مشتری",
        recipientPhone: user.phone,
        isDefault: addresses.length === 0,
      })
      setShowForm(false)
      setTitle("")
      setProvince("")
      setCity("")
      setStreet("")
      setPostalCode("")
      toast.success("نشانی جدید ثبت شد")
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "ثبت نشانی ناموفق بود")
    }
  }

  return (
    <div className="max-w-site mx-auto px-3.5 lg:px-6 pt-5 pb-24 space-y-6">
      <div className="p-5 rounded-card border border-brand-line bg-brand-pale/60 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-brand-primary text-white grid place-items-center shrink-0">
            <User className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-base font-black text-brand-ink">
              {user.firstName || user.lastName ? `${user.firstName} ${user.lastName}` : "کاربر گرامی"}
            </h1>
            <p dir="ltr" className="text-xs font-mono text-brand-muted text-right">
              {user.phone}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={logout}
          className="h-9 px-3 rounded-xl border border-rose-200 bg-white text-rose-600 text-xs font-bold inline-flex items-center gap-1.5"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>خروج</span>
        </button>
      </div>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-black text-brand-ink inline-flex items-center gap-1.5">
            <MapPin className="w-4 h-4 text-brand-primary" /> نشانی‌های من
          </h2>
          <button
            type="button"
            onClick={() => setShowForm((s) => !s)}
            className="h-9 px-3 rounded-xl bg-brand-primary text-white text-xs font-bold inline-flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" /> نشانی جدید
          </button>
        </div>

        {showForm && (
          <form onSubmit={handleAddAddress} className="p-4 rounded-card border border-brand-line bg-white grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="عنوان (مثلاً فروشگاه / انبار) *" className="h-10 px-3 rounded-xl border border-brand-line text-xs" />
            <input required value={province} onChange={(e) => setProvince(e.target.value)} placeholder="استان *" className="h-10 px-3 rounded-xl border border-brand-line text-xs" />
            <input required value={city} onChange={(e) => setCity(e.target.value)} placeholder="شهر *" className="h-10 px-3 rounded-xl border border-brand-line text-xs" />
            <input dir="ltr" value={postalCode} onChange={(e) => setPostalCode(e.target.value)} placeholder="کد پستی" className="h-10 px-3 rounded-xl border border-brand-line text-xs text-left" />
            <input required value={street} onChange={(e) => setStreet(e.target.value)} placeholder="نشانی کامل *" className="sm:col-span-2 h-10 px-3 rounded-xl border border-brand-line text-xs" />
            <button type="submit" className="sm:col-span-2 h-10 rounded-xl bg-brand-primary text-white text-xs font-extrabold">
              ذخیره نشانی
            </button>
          </form>
        )}

        {addresses.length === 0 ? (
          <p className="p-6 rounded-card border border-dashed border-brand-line text-center text-xs text-brand-muted">
            هنوز نشانی ثبت نکرده‌اید.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {addresses.map((addr) => {
              const active = selectedAddress?.id === addr.id
              return (
                <div
                  key={addr.id}
                  onClick={() => selectAddress(addr.id)}
                  className={`p-4 rounded-card border cursor-pointer flex items-start justify-between gap-2 ${
                    active ? "border-brand-primary bg-brand-soft/50" : "border-brand-line bg-white"
                  }`}
                >
                  <div className="space-y-1 text-xs">
                    <strong className="text-brand-ink">{addr.title}</strong>
                    <p className="text-brand-muted">{addr.province}، {addr.city}، {addr.street}</p>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      void deleteAddress(addr.id)
                    }}
                    className="text-brand-muted hover:text-rose-600 p-1"
                    aria-label="حذف نشانی"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}
