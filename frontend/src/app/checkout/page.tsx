"use client"

import React, { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowRight, CreditCard, MapPin, Truck } from "lucide-react"
import type { PaymentGateway, ShippingMethod } from "@/types/store"
import { useCart } from "@/context/CartContext"
import { useAuth } from "@/context/AuthContext"
import { pccRequest } from "@/lib/pcc/client"
import {
  createIdempotencyKey,
  formatPrice,
  isValidIranMobile,
  latinDigits,
  normalizePhone,
} from "@/lib/utils"

export default function CheckoutPage() {
  const router = useRouter()
  const { items, subtotal, savings, pricingReady, pricingError, clearCart } = useCart()
  const { user, token, selectedAddress, loginWithToken } = useAuth()
  const isGuest = !token || !user

  const [guestName, setGuestName] = useState("")
  const [guestPhone, setGuestPhone] = useState("")
  const [guestProvince, setGuestProvince] = useState("")
  const [guestCity, setGuestCity] = useState("")
  const [guestStreet, setGuestStreet] = useState("")
  const [guestPostalCode, setGuestPostalCode] = useState("")

  const [shippingMethods, setShippingMethods] = useState<ShippingMethod[]>([])
  const [selectedShipping, setSelectedShipping] = useState("")
  const [gateways, setGateways] = useState<PaymentGateway[]>([])
  const [selectedGateway, setSelectedGateway] = useState("")
  const [error, setError] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const attemptRef = useRef<{ signature: string; key: string } | null>(null)

  useEffect(() => {
    pccRequest<ShippingMethod[]>("/shipping/methods")
      .then((list) => {
        setShippingMethods(list)
        const def = list.find((m) => m.isDefault) || list[0]
        if (def) setSelectedShipping(def.id)
      })
      .catch(() => setShippingMethods([]))

    pccRequest<PaymentGateway[]>("/payments/gateways")
      .then((list) => {
        setGateways(list)
        if (list[0]) setSelectedGateway(list[0].id)
      })
      .catch(() => setGateways([]))
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (items.length === 0) {
      setError("سبد خرید خالی است.")
      return
    }
    if (items.some((item) => !item.product.pccId)) {
      setError("برای ثبت سفارش واقعی، اتصال کاتالوگ به سرور PCC لازم است.")
      return
    }
    const phone = normalizePhone(guestPhone)
    if (isGuest) {
      if (!guestName.trim()) return setError("نام و نام خانوادگی را وارد کنید.")
      if (!isValidIranMobile(phone)) return setError("شماره موبایل ۱۱ رقمی معتبر وارد کنید.")
      if (!guestProvince.trim() || !guestCity.trim() || !guestStreet.trim()) {
        return setError("استان، شهر و نشانی کامل تحویل را وارد کنید.")
      }
    } else if (!selectedAddress) {
      return setError("لطفاً ابتدا نشانی تحویل را در حساب کاربری ثبت کنید.")
    }

    if (!pricingReady) return setError(pricingError || "قیمت در حال محاسبه است؛ کمی صبر کنید.")
    if (!selectedGateway) return setError("روش پرداخت فعال انتخاب کنید.")

    const payload = {
      customerName: isGuest
        ? guestName.trim()
        : `${user.firstName} ${user.lastName}`.trim() || "مشتری نورصادق",
      customerPhone: isGuest ? phone : user.phone,
      items: items.map((i) => ({
        ...(i.variant?.id ? { variantId: i.variant.id } : { productId: i.product.pccId }),
        quantity: i.quantity,
      })),
      paymentMethod: selectedGateway,
      ...(selectedShipping ? { shippingMethod: selectedShipping } : {}),
      currency: "IRT",
      shippingAddress: isGuest
        ? {
            recipientName: guestName.trim(),
            phone,
            province: guestProvince.trim(),
            city: guestCity.trim(),
            street: guestStreet.trim(),
            postalCode: latinDigits(guestPostalCode.trim()),
            country: "Iran",
          }
        : {
            recipientName: selectedAddress!.recipientName || `${user.firstName} ${user.lastName}`.trim(),
            phone: selectedAddress!.recipientPhone || user.phone,
            province: selectedAddress!.province,
            city: selectedAddress!.city,
            street: selectedAddress!.street,
            postalCode: selectedAddress!.postalCode,
            country: "Iran",
          },
    }

    const signature = JSON.stringify(payload)
    if (attemptRef.current?.signature !== signature) {
      attemptRef.current = { signature, key: createIdempotencyKey() }
    }

    setSubmitting(true)
    setError("")
    try {
      const order = await pccRequest<{
        orderNumber: string
        totalAmount: string | number
        guestAuth?: { accessToken: string }
      }>(
        "/orders",
        {
          method: "POST",
          headers: { "Idempotency-Key": attemptRef.current.key },
          body: signature,
        },
        token || undefined
      )
      if (isGuest && order.guestAuth?.accessToken) {
        await loginWithToken(order.guestAuth.accessToken).catch(() => undefined)
      }
      clearCart()
      router.push(
        `/checkout/success?id=${encodeURIComponent(order.orderNumber)}&amount=${Number(order.totalAmount)}`
      )
    } catch (err) {
      setError(err instanceof Error ? err.message : "ثبت سفارش ناموفق بود")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="max-w-site mx-auto px-3.5 lg:px-6 pt-5 pb-24 space-y-5">
      <div className="flex items-center gap-3">
        <Link
          href="/cart"
          className="w-9 h-9 rounded-xl border border-brand-line grid place-items-center text-brand-ink"
        >
          <ArrowRight className="w-4 h-4" />
        </Link>
        <h1 className="text-[18px] lg:text-[24px] font-black text-brand-ink">تکمیل سفارش</h1>
      </div>

      {error && (
        <div role="alert" className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_360px] gap-6 items-start">
        <div className="space-y-4">
          {/* نشانی تحویل */}
          <section className="p-4 rounded-card border border-brand-line bg-white space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-extrabold text-brand-ink inline-flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-brand-primary" /> اطلاعات تحویل
              </h2>
              {isGuest && (
                <Link href="/auth/login?redirect=/checkout" className="text-[11px] font-bold text-brand-primary">
                  ورود به حساب
                </Link>
              )}
            </div>

            {isGuest ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  required
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder="نام و نام خانوادگی *"
                  className="h-10 px-3 rounded-xl border border-brand-line bg-brand-pale/50 text-xs outline-none focus:border-brand-primary focus:bg-white"
                />
                <input
                  required
                  dir="ltr"
                  inputMode="tel"
                  value={guestPhone}
                  onChange={(e) => setGuestPhone(e.target.value)}
                  placeholder="09121234567 *"
                  className="h-10 px-3 rounded-xl border border-brand-line bg-brand-pale/50 text-xs text-left outline-none focus:border-brand-primary focus:bg-white"
                />
                <input
                  required
                  value={guestProvince}
                  onChange={(e) => setGuestProvince(e.target.value)}
                  placeholder="استان *"
                  className="h-10 px-3 rounded-xl border border-brand-line bg-brand-pale/50 text-xs outline-none focus:border-brand-primary focus:bg-white"
                />
                <input
                  required
                  value={guestCity}
                  onChange={(e) => setGuestCity(e.target.value)}
                  placeholder="شهر *"
                  className="h-10 px-3 rounded-xl border border-brand-line bg-brand-pale/50 text-xs outline-none focus:border-brand-primary focus:bg-white"
                />
                <input
                  required
                  value={guestStreet}
                  onChange={(e) => setGuestStreet(e.target.value)}
                  placeholder="نشانی کامل پستی *"
                  className="sm:col-span-2 h-10 px-3 rounded-xl border border-brand-line bg-brand-pale/50 text-xs outline-none focus:border-brand-primary focus:bg-white"
                />
                <input
                  dir="ltr"
                  inputMode="numeric"
                  value={guestPostalCode}
                  onChange={(e) => setGuestPostalCode(e.target.value)}
                  placeholder="کد پستی ۱۰ رقمی"
                  className="h-10 px-3 rounded-xl border border-brand-line bg-brand-pale/50 text-xs text-left outline-none focus:border-brand-primary focus:bg-white"
                />
              </div>
            ) : selectedAddress ? (
              <div className="p-3 rounded-xl bg-brand-pale text-xs space-y-1">
                <strong className="text-brand-ink">{selectedAddress.title}</strong>
                <p className="text-brand-muted">
                  {selectedAddress.province}، {selectedAddress.city}، {selectedAddress.street}
                </p>
              </div>
            ) : (
              <Link href="/account" className="text-xs font-bold text-brand-primary underline">
                افزودن نشانی در حساب کاربری
              </Link>
            )}
          </section>

          {/* روش ارسال (پویا از PCC) */}
          <section className="p-4 rounded-card border border-brand-line bg-white space-y-2.5">
            <h2 className="text-sm font-extrabold text-brand-ink inline-flex items-center gap-1.5">
              <Truck className="w-4 h-4 text-brand-primary" /> روش ارسال
            </h2>
            {shippingMethods.length === 0 ? (
              <p className="text-xs text-brand-muted">روش‌های ارسال پس از اتصال به PCC نمایش داده می‌شوند.</p>
            ) : (
              <div className="space-y-2">
                {shippingMethods.map((method) => (
                  <label
                    key={method.id}
                    className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer text-xs ${
                      selectedShipping === method.id
                        ? "border-brand-primary bg-brand-soft"
                        : "border-brand-line bg-white"
                    }`}
                  >
                    <span className="flex items-center gap-2 font-bold text-brand-ink">
                      <input
                        type="radio"
                        name="shipping"
                        checked={selectedShipping === method.id}
                        onChange={() => setSelectedShipping(method.id)}
                        className="accent-brand-primary"
                      />
                      {method.name}
                    </span>
                    <span className="text-brand-muted">
                      {method.price ? `${formatPrice(method.price)} تومان` : "پس‌کرایه / هماهنگی"}
                    </span>
                  </label>
                ))}
              </div>
            )}
          </section>

          {/* روش پرداخت (پویا از PCC) */}
          <section className="p-4 rounded-card border border-brand-line bg-white space-y-2.5">
            <h2 className="text-sm font-extrabold text-brand-ink inline-flex items-center gap-1.5">
              <CreditCard className="w-4 h-4 text-brand-primary" /> روش پرداخت
            </h2>
            {gateways.length === 0 ? (
              <p className="text-xs text-brand-muted">روش‌های پرداخت فعال پس از اتصال به PCC نمایش داده می‌شوند.</p>
            ) : (
              <div className="space-y-2">
                {gateways.map((gw) => (
                  <label
                    key={gw.id}
                    className={`p-3 rounded-xl border flex items-center gap-2 cursor-pointer text-xs font-bold ${
                      selectedGateway === gw.id
                        ? "border-brand-primary bg-brand-soft text-brand-primary"
                        : "border-brand-line bg-white text-brand-ink"
                    }`}
                  >
                    <input
                      type="radio"
                      name="gateway"
                      checked={selectedGateway === gw.id}
                      onChange={() => setSelectedGateway(gw.id)}
                      className="accent-brand-primary"
                    />
                    {gw.name}
                  </label>
                ))}
              </div>
            )}
          </section>
        </div>

        <aside className="p-5 rounded-card border border-brand-line bg-brand-pale/60 space-y-4">
          <h2 className="text-sm font-black text-brand-ink">مبلغ نهایی سفارش</h2>
          <div className="space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-brand-muted">تعداد اقلام</span>
              <span className="font-bold tabular-nums">{items.length.toLocaleString("fa-IR")} ردیف</span>
            </div>
            {savings > 0 && (
              <div className="flex justify-between text-brand-stock">
                <span>تخفیف عمده</span>
                <span className="font-bold tabular-nums">-{formatPrice(savings)} تومان</span>
              </div>
            )}
            <div className="flex justify-between pt-3 border-t border-brand-line text-sm">
              <span className="font-extrabold">جمع کل</span>
              <strong className="font-black text-brand-primary tabular-nums">
                {formatPrice(subtotal)} تومان
              </strong>
            </div>
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="w-full h-12 rounded-xl bg-brand-primary hover:bg-brand-primary-hover text-white text-sm font-extrabold disabled:opacity-50 shadow-brand-btn"
          >
            {submitting ? "در حال ثبت سفارش..." : "ثبت نهایی سفارش"}
          </button>
        </aside>
      </form>
    </div>
  )
}
