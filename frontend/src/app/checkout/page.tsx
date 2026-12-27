"use client"

import React, { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { CreditCard } from "lucide-react"
import { ArrowLeftIcon, CartIcon, ShieldIcon, TruckIcon } from "@/components/common/BrandIcons"
import type { PaymentGateway, ShippingMethod } from "@/types/store"
import { useCart } from "@/context/CartContext"
import { useAuth } from "@/context/AuthContext"
import { Breadcrumb } from "@/components/common/Breadcrumb"
import { ReceiptUploadBox } from "@/components/checkout/ReceiptUploadBox"
import { pccRequest } from "@/lib/pcc/client"
import { isBankTransferMethod, uploadPaymentReceipt } from "@/lib/pcc/receipts"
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
  const {
    user,
    token,
    addresses,
    selectedAddress,
    selectAddress,
    addAddress,
    loginWithToken,
  } = useAuth()
  const isGuest = !token || !user

  const [addressPickerOpen, setAddressPickerOpen] = useState(false)
  const [addingAddress, setAddingAddress] = useState(false)
  const [addrTitle, setAddrTitle] = useState("")
  const [addrRecipient, setAddrRecipient] = useState("")
  const [addrPhone, setAddrPhone] = useState("")
  const [addrProvince, setAddrProvince] = useState("")
  const [addrCity, setAddrCity] = useState("")
  const [addrStreet, setAddrStreet] = useState("")
  const [addrPostalCode, setAddrPostalCode] = useState("")
  const [addrBusy, setAddrBusy] = useState(false)
  const [addrError, setAddrError] = useState("")

  const handleSaveNewAddress = async () => {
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
      setAddingAddress(false)
      setAddressPickerOpen(false)
    } catch (err) {
      setAddrError(err instanceof Error ? err.message : "ذخیره نشانی انجام نشد.")
    } finally {
      setAddrBusy(false)
    }
  }

  const [guestFirstName, setGuestFirstName] = useState("")
  const [guestLastName, setGuestLastName] = useState("")
  const [guestPhone, setGuestPhone] = useState("")
  const [guestProvince, setGuestProvince] = useState("")
  const [guestCity, setGuestCity] = useState("")
  const [guestStreet, setGuestStreet] = useState("")
  const [guestPostalCode, setGuestPostalCode] = useState("")
  const [orderNote, setOrderNote] = useState("")

  const [shippingMethods, setShippingMethods] = useState<ShippingMethod[]>([])
  const [selectedShipping, setSelectedShipping] = useState("")
  const [gateways, setGateways] = useState<PaymentGateway[]>([])
  const [selectedGateway, setSelectedGateway] = useState("")
  const [receiptFile, setReceiptFile] = useState<File | null>(null)
  const [receiptTracking, setReceiptTracking] = useState("")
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

  const activeGatewayObj = gateways.find((g) => g.id === selectedGateway) || null
  const isBankTransfer = isBankTransferMethod(selectedGateway)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (items.length === 0) {
      setError("سبد خرید خالی است.")
      return
    }
    if (items.some((item) => !item.product.pccId)) {
      setError("برای ثبت سفارش واقعی، اتصال کاتالوگ به سرور لازم است.")
      return
    }
    const cleanFirst = guestFirstName.trim()
    const cleanLast = guestLastName.trim()
    const fullName = `${cleanFirst} ${cleanLast}`.trim()
    const phone = normalizePhone(guestPhone)
    if (isGuest) {
      if (!cleanFirst || !cleanLast) {
        return setError("نام و نام خانوادگی را به‌صورت جداگانه وارد کنید.")
      }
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
        ? fullName
        : `${user.firstName} ${user.lastName}`.trim() || "مشتری نورصادق",
      customerPhone: isGuest ? phone : user.phone,
      items: items.map((i) => ({
        ...(i.variant?.id ? { variantId: i.variant.id } : { productId: i.product.pccId }),
        quantity: i.quantity,
      })),
      paymentMethod: selectedGateway,
      ...(selectedShipping ? { shippingMethod: selectedShipping } : {}),
      ...(orderNote.trim() ? { customerNotes: orderNote.trim() } : {}),
      currency: "IRT",
      shippingAddress: isGuest
        ? {
            recipientName: fullName,
            phone,
            province: guestProvince.trim(),
            city: guestCity.trim(),
            street: guestStreet.trim(),
            postalCode: latinDigits(guestPostalCode.trim()),
            country: "Iran",
          }
        : {
            recipientName:
              selectedAddress!.recipientName || `${user.firstName} ${user.lastName}`.trim(),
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
        id: string
        orderNumber: string
        totalAmount: string | number
        paymentMethod?: string
        guestAuth?: { accessToken: string }
        guestPayment?: { token: string; expiresAt: string } | null
      }>(
        "/orders",
        {
          method: "POST",
          headers: { "Idempotency-Key": attemptRef.current.key },
          body: signature,
        },
        token || undefined
      )

      let activeToken = token || null
      let autoLoggedIn = false
      if (isGuest && order.guestAuth?.accessToken) {
        activeToken = order.guestAuth.accessToken
        autoLoggedIn = true
        // ذخیره دقیق نام و نام خانوادگی تفکیک‌شده (مناسب نام‌های چندبخشی) قبل از رفرش پروفایل
        await pccRequest(
          "/auth/profile",
          {
            method: "PATCH",
            body: JSON.stringify({ firstName: cleanFirst, lastName: cleanLast }),
          },
          activeToken
        ).catch(() => undefined)
        // ثبت خودکار نشانی واردشده در حساب کاربری جدید به‌عنوان آدرس پیش‌فرض
        await pccRequest(
          "/users/addresses",
          {
            method: "POST",
            body: JSON.stringify({
              title: "نشانی تحویل",
              recipientName: fullName,
              phone,
              province: guestProvince.trim(),
              city: guestCity.trim(),
              street: guestStreet.trim(),
              ...(guestPostalCode.trim()
                ? { postalCode: latinDigits(guestPostalCode.trim()) }
                : {}),
              isDefaultShipping: true,
            }),
          },
          activeToken
        ).catch(() => undefined)
        await loginWithToken(activeToken).catch(() => undefined)
      }

      if (order.guestPayment?.token && typeof window !== "undefined") {
        sessionStorage.setItem(`noorsadegh_guest_pay_${order.id}`, order.guestPayment.token)
      }

      let receiptState = ""
      if (isBankTransfer && receiptFile) {
        try {
          await uploadPaymentReceipt({
            orderId: order.id,
            file: receiptFile,
            trackingNumber: receiptTracking,
            token: activeToken,
            guestPaymentToken: order.guestPayment?.token || null,
          })
          receiptState = "uploaded"
        } catch {
          receiptState = "failed"
        }
      }

      clearCart()
      const nextParams = new URLSearchParams({
        id: order.orderNumber,
        orderId: order.id,
        amount: String(Number(order.totalAmount)),
        paymentMethod: selectedGateway,
      })
      if (autoLoggedIn) nextParams.set("autoLoggedIn", "1")
      if (receiptState) nextParams.set("receipt", receiptState)
      router.push(`/checkout/success?${nextParams.toString()}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : "ثبت سفارش ناموفق بود")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="max-w-site mx-auto px-3.5 lg:px-6 pt-5 lg:pt-7 pb-24 lg:pb-12">
      <Breadcrumb
        items={[
          { label: "خانه", href: "/" },
          { label: "سبد خرید", href: "/cart" },
          { label: "ثبت سفارش" },
        ]}
      />

      <header className="mb-6 space-y-1">
        <span className="text-[11px] font-extrabold text-brand-primary block">
          یک گام تا هماهنگی خرید
        </span>
        <h1 className="text-[24px] lg:text-[34px] font-black text-brand-ink leading-tight">
          ثبت درخواست سفارش
        </h1>
        <p className="text-[12px] lg:text-[13px] text-brand-muted">
          اطلاعات تماس و نشانی تحویل را وارد کنید تا سفارش شما به‌صورت مستقیم ثبت شود.
        </p>
      </header>

      {items.length === 0 ? (
        <div className="p-11 rounded-[16px] border border-dashed border-[#C7D8F1] bg-brand-pale flex flex-col items-center gap-2.5 text-center">
          <CartIcon className="w-10 h-10 text-[#7FA6DC]" />
          <h2 className="text-[17px] font-black text-brand-ink">سبد خرید خالی است</h2>
          <p className="text-xs text-[#7D8BA0]">برای ادامه، ابتدا محصولی به سبد خرید اضافه کنید.</p>
          <Link
            href="/products"
            className="mt-2 h-10 px-5 rounded-xl bg-brand-primary text-white text-xs font-extrabold inline-flex items-center gap-1.5"
          >
            <span>رفتن به فروشگاه</span>
            <ArrowLeftIcon className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_330px] items-start gap-5">
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div
                role="alert"
                className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 space-y-1.5"
              >
                <p>{error}</p>
                {isGuest && error.includes("قبلاً ثبت‌نام") && (
                  <Link
                    href="/auth/login?redirect=/checkout"
                    className="inline-block font-extrabold text-brand-primary underline"
                  >
                    ورود به حساب کاربری
                  </Link>
                )}
              </div>
            )}

            <section className="p-5 rounded-[15px] border border-brand-line bg-white space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-[15px] font-black text-brand-ink">اطلاعات تحویل و تماس</h2>
                {isGuest && (
                  <Link
                    href="/auth/login?redirect=/checkout"
                    className="text-[11px] font-extrabold text-brand-primary hover:underline"
                  >
                    ورود به حساب همکاران
                  </Link>
                )}
              </div>

              {isGuest ? (
                <div className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <label className="space-y-1 text-[11px] font-extrabold text-[#5F6F86]">
                      <span>نام *</span>
                      <input
                        required
                        autoComplete="given-name"
                        value={guestFirstName}
                        onChange={(e) => setGuestFirstName(e.target.value)}
                        placeholder="مثلاً علی"
                        className="w-full h-11 px-3 rounded-[9px] border border-[#E1E7F0] text-xs outline-none focus:border-[#9BB9E2]"
                      />
                    </label>
                    <label className="space-y-1 text-[11px] font-extrabold text-[#5F6F86]">
                      <span>نام خانوادگی *</span>
                      <input
                        required
                        autoComplete="family-name"
                        value={guestLastName}
                        onChange={(e) => setGuestLastName(e.target.value)}
                        placeholder="مثلاً رضایی"
                        className="w-full h-11 px-3 rounded-[9px] border border-[#E1E7F0] text-xs outline-none focus:border-[#9BB9E2]"
                      />
                    </label>
                    <label className="space-y-1 text-[11px] font-extrabold text-[#5F6F86]">
                      <span>شماره موبایل *</span>
                      <input
                        required
                        dir="ltr"
                        type="tel"
                        inputMode="tel"
                        autoComplete="tel"
                        value={guestPhone}
                        onChange={(e) => setGuestPhone(e.target.value)}
                        placeholder="09121234567"
                        className="w-full h-11 px-3 rounded-[9px] border border-[#E1E7F0] text-xs text-left outline-none focus:border-[#9BB9E2]"
                      />
                    </label>
                    <label className="space-y-1 text-[11px] font-extrabold text-[#5F6F86]">
                      <span>استان *</span>
                      <input
                        required
                        value={guestProvince}
                        onChange={(e) => setGuestProvince(e.target.value)}
                        className="w-full h-11 px-3 rounded-[9px] border border-[#E1E7F0] text-xs outline-none focus:border-[#9BB9E2]"
                      />
                    </label>
                    <label className="space-y-1 text-[11px] font-extrabold text-[#5F6F86]">
                      <span>شهر *</span>
                      <input
                        required
                        value={guestCity}
                        onChange={(e) => setGuestCity(e.target.value)}
                        className="w-full h-11 px-3 rounded-[9px] border border-[#E1E7F0] text-xs outline-none focus:border-[#9BB9E2]"
                      />
                    </label>
                    <label className="space-y-1 text-[11px] font-extrabold text-[#5F6F86]">
                      <span>کد پستی</span>
                      <input
                        dir="ltr"
                        inputMode="numeric"
                        value={guestPostalCode}
                        onChange={(e) => setGuestPostalCode(e.target.value)}
                        className="w-full h-11 px-3 rounded-[9px] border border-[#E1E7F0] text-xs text-left outline-none focus:border-[#9BB9E2]"
                      />
                    </label>
                    <label className="sm:col-span-2 space-y-1 text-[11px] font-extrabold text-[#5F6F86]">
                      <span>نشانی کامل *</span>
                      <textarea
                        required
                        rows={3}
                        value={guestStreet}
                        onChange={(e) => setGuestStreet(e.target.value)}
                        className="w-full p-3 rounded-[9px] border border-[#E1E7F0] text-xs outline-none focus:border-[#9BB9E2]"
                      />
                    </label>
                    <label className="sm:col-span-2 space-y-1 text-[11px] font-extrabold text-[#5F6F86]">
                      <span>توضیحات سفارش</span>
                      <input
                        value={orderNote}
                        onChange={(e) => setOrderNote(e.target.value)}
                        placeholder="اختیاری"
                        className="w-full h-11 px-3 rounded-[9px] border border-[#E1E7F0] text-xs outline-none focus:border-[#9BB9E2]"
                      />
                    </label>
                  </div>
                  <p className="text-[10.5px] text-[#526780] bg-[#F4F8FF] border border-[#DCE8F8] rounded-xl px-3 py-2 leading-6">
                    پس از ثبت سفارش، حساب کاربری شما با این شماره موبایل و نام و نام خانوادگی به‌صورت خودکار ایجاد شده و وارد حساب می‌شوید.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {selectedAddress && !addressPickerOpen ? (
                    <div className="p-3.5 rounded-xl bg-brand-pale text-xs space-y-1">
                      <strong className="text-brand-ink">{selectedAddress.title}</strong>
                      <p className="text-brand-muted">
                        {selectedAddress.province}، {selectedAddress.city}، {selectedAddress.street}
                      </p>
                      <button
                        type="button"
                        onClick={() => setAddressPickerOpen(true)}
                        className="inline-block text-[11px] font-bold text-brand-primary pt-1 hover:underline"
                      >
                        تغییر نشانی
                      </button>
                    </div>
                  ) : (
                    <div className="p-3.5 rounded-xl border border-[#DCE8F8] bg-[#F8FAFF] space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <strong className="text-xs font-black text-brand-ink">
                          {addresses.length > 0 ? "انتخاب یا افزودن نشانی" : "افزودن نشانی تحویل"}
                        </strong>
                        {selectedAddress && (
                          <button
                            type="button"
                            onClick={() => {
                              setAddressPickerOpen(false)
                              setAddingAddress(false)
                              setAddrError("")
                            }}
                            className="text-[11px] font-bold text-[#6E7D92] hover:text-brand-primary"
                          >
                            بستن
                          </button>
                        )}
                      </div>

                      {addresses.length > 0 && !addingAddress && (
                        <div className="space-y-2">
                          {addresses.map((addr) => {
                            const active = selectedAddress?.id === addr.id
                            return (
                              <button
                                key={addr.id}
                                type="button"
                                onClick={() => {
                                  selectAddress(addr.id)
                                  setAddressPickerOpen(false)
                                }}
                                className={`w-full text-right p-3 rounded-xl border text-xs space-y-0.5 transition-colors ${
                                  active
                                    ? "border-brand-primary bg-white ring-1 ring-brand-primary/20"
                                    : "border-[#E1E7F0] bg-white hover:border-[#ADC6E8]"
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
                        </div>
                      )}

                      {addingAddress || addresses.length === 0 ? (
                        <div className="space-y-2.5 pt-1">
                          {addrError && (
                            <p className="text-[11px] text-rose-600 bg-rose-50 border border-rose-200 rounded-lg px-2.5 py-1.5">
                              {addrError}
                            </p>
                          )}
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            <input
                              value={addrTitle}
                              onChange={(e) => setAddrTitle(e.target.value)}
                              placeholder="عنوان (مثلاً فروشگاه یا منزل) *"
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
                              className="sm:col-span-2 w-full p-3 rounded-[9px] border border-[#E1E7F0] bg-white text-xs outline-none focus:border-[#9BB9E2]"
                            />
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              disabled={addrBusy}
                              onClick={handleSaveNewAddress}
                              className="h-9 px-4 rounded-lg bg-brand-primary text-white text-xs font-extrabold disabled:opacity-50"
                            >
                              {addrBusy ? "در حال ذخیره..." : "ذخیره و انتخاب نشانی"}
                            </button>
                            {addresses.length > 0 && (
                              <button
                                type="button"
                                onClick={() => {
                                  setAddingAddress(false)
                                  setAddrError("")
                                }}
                                className="h-9 px-3 rounded-lg border border-[#DCE8F8] bg-white text-xs font-bold text-[#5F6F86]"
                              >
                                انصراف
                              </button>
                            )}
                          </div>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setAddingAddress(true)}
                          className="w-full h-9 rounded-lg border border-dashed border-[#9BB9E2] bg-white text-xs font-extrabold text-brand-primary hover:bg-[#F3F7FD]"
                        >
                          + افزودن نشانی جدید
                        </button>
                      )}
                    </div>
                  )}

                  <label className="block space-y-1 text-[11px] font-extrabold text-[#5F6F86]">
                    <span>توضیحات سفارش</span>
                    <input
                      value={orderNote}
                      onChange={(e) => setOrderNote(e.target.value)}
                      placeholder="اختیاری"
                      className="w-full h-11 px-3 rounded-[9px] border border-[#E1E7F0] text-xs outline-none focus:border-[#9BB9E2]"
                    />
                  </label>
                </div>
              )}

              {/* روش ارسال */}
              <div className="pt-3 border-t border-[#EDF1F6] space-y-2">
                <h3 className="text-xs font-black text-brand-ink inline-flex items-center gap-1.5">
                  <TruckIcon className="w-4 h-4 text-brand-primary" /> روش ارسال
                </h3>
                {shippingMethods.length === 0 ? (
                  <p className="text-[11px] text-brand-muted">روش ارسال پس از بررسی مقصد هماهنگ می‌شود.</p>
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
                        <span className="text-brand-muted tabular-nums">
                          {method.price ? `${formatPrice(method.price)} تومان` : "پس‌کرایه / هماهنگی"}
                        </span>
                      </label>
                    ))}
                  </div>
                )}
              </div>

              {/* روش پرداخت */}
              <div className="pt-3 border-t border-[#EDF1F6] space-y-2.5">
                <h3 className="text-xs font-black text-brand-ink inline-flex items-center gap-1.5">
                  <CreditCard className="w-4 h-4 text-brand-primary" /> روش پرداخت
                </h3>
                {gateways.length === 0 ? (
                  <p className="text-[11px] text-brand-muted">روش‌های پرداخت فعال از سرور دریافت می‌شوند.</p>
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
                        <span>{gw.name}</span>
                      </label>
                    ))}
                  </div>
                )}

                {isBankTransfer && (
                  <ReceiptUploadBox
                    gateway={activeGatewayObj}
                    file={receiptFile}
                    trackingNumber={receiptTracking}
                    onFileChange={setReceiptFile}
                    onTrackingChange={setReceiptTracking}
                  />
                )}
              </div>

              <div className="p-3 rounded-xl border border-[#DCE8F8] bg-[#F4F8FF] text-[#526780] text-[10.5px] leading-7 flex items-start gap-2">
                <ShieldIcon className="w-4 h-4 text-brand-primary shrink-0 mt-0.5" />
                <span>
                  این فرم مستقیماً به سامانهٔ فروش و سفارش‌گیری نورصادق متصل است و سفارش شما با کد پیگیری یکتا ثبت می‌شود.
                </span>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full sm:w-auto h-11 px-6 rounded-xl bg-brand-primary hover:bg-brand-primary-hover text-white text-xs font-extrabold inline-flex items-center justify-center gap-1.5 disabled:opacity-50 shadow-brand-btn"
              >
                <span>
                  {submitting
                    ? receiptFile && isBankTransfer
                      ? "در حال ثبت سفارش و آپلود فیش..."
                      : "در حال ثبت سفارش..."
                    : "ثبت نهایی سفارش"}
                </span>
                <ArrowLeftIcon className="w-4 h-4" />
              </button>
            </section>
          </form>

          <aside className="lg:sticky lg:top-[152px] p-5 rounded-[15px] border border-brand-line bg-white space-y-3">
            <h2 className="text-[15px] font-black text-brand-ink">خلاصه سبد</h2>
            <div className="max-h-[240px] overflow-auto space-y-2.5 pl-1">
              {items.map((item) => {
                const unit =
                  item.variant?.price ?? item.product.salePrice ?? item.product.basePrice
                return (
                  <div
                    key={`${item.product.id}-${item.variant?.id || "d"}`}
                    className="flex items-center justify-between gap-2 text-[11px] text-[#6E7D92]"
                  >
                    <span className="truncate">
                      {item.product.title} × {item.quantity.toLocaleString("fa-IR")}
                    </span>
                    <strong className="text-brand-ink shrink-0 tabular-nums">
                      {formatPrice(unit * item.quantity)}
                    </strong>
                  </div>
                )
              })}
            </div>
            <div className="pt-2 border-t border-[#EDF0F5] space-y-2 text-[11.5px]">
              <div className="flex justify-between text-[#7D899A]">
                <span>جمع اقلام</span>
                <strong className="text-brand-ink tabular-nums">
                  {formatPrice(subtotal + savings)} تومان
                </strong>
              </div>
              {savings > 0 && (
                <div className="flex justify-between text-brand-stock">
                  <span>تخفیف عمده</span>
                  <strong className="tabular-nums">-{formatPrice(savings)} تومان</strong>
                </div>
              )}
              <div className="flex justify-between text-[#7D899A]">
                <span>هزینه ارسال</span>
                <span>پس از هماهنگی</span>
              </div>
              <div className="pt-2.5 border-t border-[#EDF0F5] flex justify-between items-center">
                <span className="text-xs font-extrabold text-brand-ink">جمع کالاها</span>
                <strong className="text-[16px] font-black text-brand-primary tabular-nums">
                  {formatPrice(subtotal)} تومان
                </strong>
              </div>
            </div>
            <p className="text-[10px] text-[#8B97A8] leading-6">
              قیمت نهایی و روش ارسال پس از بررسی موجودی و مقصد، با شما هماهنگ می‌شود.
            </p>
          </aside>
        </div>
      )}
    </div>
  )
}
