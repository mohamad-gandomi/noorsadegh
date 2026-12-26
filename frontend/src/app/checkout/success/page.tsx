"use client"

import React, { Suspense, useEffect, useState } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { CheckCircle2, UserCheck } from "lucide-react"
import type { PaymentGateway } from "@/types/store"
import { useAuth } from "@/context/AuthContext"
import { ReceiptUploadBox } from "@/components/checkout/ReceiptUploadBox"
import { pccRequest } from "@/lib/pcc/client"
import {
  isBankTransferMethod,
  uploadPaymentReceipt,
} from "@/lib/pcc/receipts"
import { formatPrice } from "@/lib/utils"

function SuccessContent() {
  const params = useSearchParams()
  const { token, user } = useAuth()

  const orderNumber = params.get("id") || "—"
  const orderId = params.get("orderId") || ""
  const amount = Number(params.get("amount") || 0)
  const paymentMethod = params.get("paymentMethod") || ""
  const autoLoggedIn = params.get("autoLoggedIn") === "1"
  const initialReceipt = params.get("receipt") || ""

  const [gateway, setGateway] = useState<PaymentGateway | null>(null)
  const [receiptStatus, setReceiptStatus] = useState<"" | "uploaded" | "failed">(
    initialReceipt === "uploaded"
      ? "uploaded"
      : initialReceipt === "failed"
        ? "failed"
        : ""
  )
  const [file, setFile] = useState<File | null>(null)
  const [tracking, setTracking] = useState("")
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState("")

  const showReceiptUploader = isBankTransferMethod(paymentMethod) && Boolean(orderId)

  useEffect(() => {
    if (!showReceiptUploader) return
    pccRequest<PaymentGateway[]>("/payments/gateways")
      .then((list) => {
        setGateway(list.find((g) => g.id === paymentMethod) || null)
      })
      .catch(() => setGateway(null))
  }, [showReceiptUploader, paymentMethod])

  const handleUpload = async () => {
    if (!file || !orderId) {
      setUploadError("ابتدا تصویر یا PDF فیش واریزی را انتخاب کنید.")
      return
    }
    setUploading(true)
    setUploadError("")
    try {
      const guestPaymentToken =
        typeof window !== "undefined"
          ? sessionStorage.getItem(`noorsadegh_guest_pay_${orderId}`)
          : null
      await uploadPaymentReceipt({
        orderId,
        file,
        trackingNumber: tracking,
        token,
        guestPaymentToken,
      })
      setReceiptStatus("uploaded")
      setFile(null)
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "آپلود فیش انجام نشد.")
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="max-w-lg mx-auto px-4 py-12 space-y-5">
      <div className="text-center space-y-3">
        <div className="w-16 h-16 rounded-full bg-brand-soft text-brand-primary grid place-items-center mx-auto">
          <CheckCircle2 className="w-9 h-9" />
        </div>
        <h1 className="text-xl font-black text-brand-ink">سفارش شما با موفقیت ثبت شد</h1>
        <p className="text-xs text-brand-muted">
          شماره سفارش: <strong className="text-brand-ink font-mono">{orderNumber}</strong>
        </p>
        {amount > 0 && (
          <p className="text-sm font-extrabold text-brand-primary tabular-nums">
            مبلغ: {formatPrice(amount)} تومان
          </p>
        )}
      </div>

      {autoLoggedIn && (
        <div className="p-3.5 rounded-xl border border-emerald-200 bg-emerald-50 text-xs text-emerald-900 flex items-start gap-2 leading-6">
          <UserCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          <span>
            حساب کاربری شما با نام{" "}
            <strong>
              {user ? `${user.firstName} ${user.lastName}`.trim() || "شما" : "شما"}
            </strong>{" "}
            و شماره موبایل واردشده ساخته شد و هم‌اکنون وارد حساب هستید.
          </span>
        </div>
      )}

      {showReceiptUploader && (
        <div className="space-y-3">
          {receiptStatus === "uploaded" ? (
            <div className="p-4 rounded-xl border border-emerald-200 bg-emerald-50 text-xs text-emerald-900 text-center space-y-1">
              <strong className="block font-black">فیش واریزی با موفقیت بارگذاری شد</strong>
              <p>فیش شما در انتظار بررسی و تأیید مدیریت است.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {receiptStatus === "failed" && (
                <p className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800">
                  سفارش شما ثبت شد، اما بارگذاری فیش انجام نشد. لطفاً دوباره فیش را ارسال کنید.
                </p>
              )}
              <ReceiptUploadBox
                gateway={gateway}
                file={file}
                trackingNumber={tracking}
                onFileChange={setFile}
                onTrackingChange={setTracking}
                error={uploadError}
              />
              <button
                type="button"
                disabled={uploading || !file}
                onClick={handleUpload}
                className="w-full h-11 rounded-xl bg-brand-primary hover:bg-brand-primary-hover text-white text-xs font-extrabold disabled:opacity-50"
              >
                {uploading ? "در حال آپلود فیش..." : "ارسال فیش واریزی"}
              </button>
            </div>
          )}
        </div>
      )}

      <div className="flex items-center justify-center gap-2 pt-2">
        <Link
          href="/account"
          className="h-10 px-4 rounded-xl bg-brand-primary text-white text-xs font-extrabold inline-flex items-center"
        >
          مشاهده حساب کاربری
        </Link>
        <Link
          href="/products"
          className="h-10 px-4 rounded-xl border border-brand-line text-brand-ink text-xs font-bold inline-flex items-center"
        >
          بازگشت به فروشگاه
        </Link>
      </div>
    </div>
  )
}

export default function CheckoutSuccessPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center text-xs">در حال بارگذاری...</div>}>
      <SuccessContent />
    </Suspense>
  )
}
