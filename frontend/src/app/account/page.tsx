"use client"

import React, { useEffect, useState } from "react"
import Link from "next/link"
import { LogOut, MapPin, Package, Plus, Trash2, Upload, User } from "lucide-react"
import { toast } from "sonner"
import type { PaymentGateway } from "@/types/store"
import { useAuth } from "@/context/AuthContext"
import { Breadcrumb } from "@/components/common/Breadcrumb"
import { ReceiptUploadBox } from "@/components/checkout/ReceiptUploadBox"
import { pccRequest } from "@/lib/pcc/client"
import {
  fetchMyOrders,
  getOrderStatusLabel,
  type CustomerOrderSummary,
} from "@/lib/pcc/orders"
import { isBankTransferMethod, uploadPaymentReceipt } from "@/lib/pcc/receipts"
import { formatPrice } from "@/lib/utils"

export default function AccountPage() {
  const {
    isLoggedIn,
    isReady,
    token,
    user,
    addresses,
    selectedAddress,
    selectAddress,
    addAddress,
    deleteAddress,
    logout,
  } = useAuth()

  const [orders, setOrders] = useState<CustomerOrderSummary[]>([])
  const [ordersLoading, setOrdersLoading] = useState(false)
  const [bankGateway, setBankGateway] = useState<PaymentGateway | null>(null)
  const [uploadingOrderId, setUploadingOrderId] = useState<string | null>(null)
  const [receiptFile, setReceiptFile] = useState<File | null>(null)
  const [receiptTracking, setReceiptTracking] = useState("")
  const [receiptBusy, setReceiptBusy] = useState(false)
  const [receiptError, setReceiptError] = useState("")

  const [showForm, setShowForm] = useState(false)
  const [title, setTitle] = useState("")
  const [province, setProvince] = useState("")
  const [city, setCity] = useState("")
  const [street, setStreet] = useState("")
  const [postalCode, setPostalCode] = useState("")

  useEffect(() => {
    if (!token) return
    setOrdersLoading(true)
    fetchMyOrders(token)
      .then((list) => setOrders(list))
      .catch(() => setOrders([]))
      .finally(() => setOrdersLoading(false))

    pccRequest<PaymentGateway[]>("/payments/gateways")
      .then((list) => {
        setBankGateway(list.find((g) => isBankTransferMethod(g.id)) || null)
      })
      .catch(() => setBankGateway(null))
  }, [token])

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
          ورود به حساب همکاران
        </Link>
      </div>
    )
  }

  const handleReceiptSubmit = async (orderId: string) => {
    if (!receiptFile || !token) {
      setReceiptError("ابتدا فایل فیش را انتخاب کنید.")
      return
    }
    setReceiptBusy(true)
    setReceiptError("")
    try {
      await uploadPaymentReceipt({
        orderId,
        file: receiptFile,
        trackingNumber: receiptTracking,
        token,
      })
      toast.success("فیش واریزی بارگذاری شد و در انتظار تأیید مدیریت است.")
      setUploadingOrderId(null)
      setReceiptFile(null)
      setReceiptTracking("")
    } catch (err) {
      setReceiptError(err instanceof Error ? err.message : "بارگذاری فیش انجام نشد.")
    } finally {
      setReceiptBusy(false)
    }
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
      <Breadcrumb items={[{ label: "خانه", href: "/" }, { label: "حساب کاربری" }]} />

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
              {user.phone || user.email}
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

      {/* سفارش‌های من */}
      <section className="space-y-3">
        <h2 className="text-sm font-black text-brand-ink inline-flex items-center gap-1.5">
          <Package className="w-4 h-4 text-brand-primary" /> سفارش‌های من
        </h2>

        {ordersLoading ? (
          <p className="p-5 rounded-card border border-brand-line text-center text-xs text-brand-muted">
            در حال دریافت سفارش‌ها...
          </p>
        ) : orders.length === 0 ? (
          <div className="p-6 rounded-card border border-dashed border-brand-line text-center space-y-2">
            <p className="text-xs text-brand-muted">هنوز سفارشی در حساب شما ثبت نشده است.</p>
            <Link
              href="/products"
              className="inline-flex h-9 px-4 items-center rounded-xl bg-brand-primary text-white text-xs font-bold"
            >
              مشاهده فروشگاه
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {orders.map((order) => {
              const canUploadReceipt =
                isBankTransferMethod(order.paymentMethod) &&
                order.paymentStatus !== "PAID" &&
                order.status !== "CANCELLED"
              const isOpen = uploadingOrderId === order.id

              return (
                <div
                  key={order.id}
                  className="p-4 rounded-card border border-brand-line bg-white space-y-3 text-xs"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="space-y-1">
                      <strong className="text-brand-ink font-black block">
                        سفارش #{order.orderNumber}
                      </strong>
                      <span className="text-brand-muted block">
                        {new Date(order.createdAt).toLocaleDateString("fa-IR")}
                      </span>
                    </div>
                    <div className="text-left space-y-1">
                      <span className="inline-block px-2 py-0.5 rounded-full bg-[#EEF4FF] text-brand-primary text-[10px] font-extrabold">
                        {getOrderStatusLabel(order.status)}
                      </span>
                      <strong className="block text-brand-ink tabular-nums">
                        {formatPrice(Number(order.totalAmount) || 0)} تومان
                      </strong>
                    </div>
                  </div>

                  {canUploadReceipt && (
                    <div className="space-y-2 pt-2 border-t border-[#EDF1F6]">
                      <button
                        type="button"
                        onClick={() => {
                          setUploadingOrderId(isOpen ? null : order.id)
                          setReceiptFile(null)
                          setReceiptTracking("")
                          setReceiptError("")
                        }}
                        className="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-brand-primary hover:underline"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        <span>{isOpen ? "بستن فرم فیش" : "آپلود فیش واریزی"}</span>
                      </button>

                      {isOpen && (
                        <div className="space-y-2">
                          <ReceiptUploadBox
                            compact
                            gateway={bankGateway}
                            file={receiptFile}
                            trackingNumber={receiptTracking}
                            onFileChange={setReceiptFile}
                            onTrackingChange={setReceiptTracking}
                            error={receiptError}
                          />
                          <button
                            type="button"
                            disabled={receiptBusy || !receiptFile}
                            onClick={() => void handleReceiptSubmit(order.id)}
                            className="w-full h-9 rounded-xl bg-brand-primary text-white text-xs font-extrabold disabled:opacity-50"
                          >
                            {receiptBusy ? "در حال ارسال..." : "ارسال فیش واریزی"}
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </section>

      {/* نشانی‌ها */}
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
          <form
            onSubmit={handleAddAddress}
            className="p-4 rounded-card border border-brand-line bg-white grid grid-cols-1 sm:grid-cols-2 gap-2.5"
          >
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="عنوان (مثلاً فروشگاه / انبار) *"
              className="h-10 px-3 rounded-xl border border-brand-line text-xs"
            />
            <input
              required
              value={province}
              onChange={(e) => setProvince(e.target.value)}
              placeholder="استان *"
              className="h-10 px-3 rounded-xl border border-brand-line text-xs"
            />
            <input
              required
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="شهر *"
              className="h-10 px-3 rounded-xl border border-brand-line text-xs"
            />
            <input
              dir="ltr"
              value={postalCode}
              onChange={(e) => setPostalCode(e.target.value)}
              placeholder="کد پستی"
              className="h-10 px-3 rounded-xl border border-brand-line text-xs text-left"
            />
            <input
              required
              value={street}
              onChange={(e) => setStreet(e.target.value)}
              placeholder="نشانی کامل *"
              className="sm:col-span-2 h-10 px-3 rounded-xl border border-brand-line text-xs"
            />
            <button
              type="submit"
              className="sm:col-span-2 h-10 rounded-xl bg-brand-primary text-white text-xs font-extrabold"
            >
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
                    <p className="text-brand-muted">
                      {addr.province}، {addr.city}، {addr.street}
                    </p>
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
