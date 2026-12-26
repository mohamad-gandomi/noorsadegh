"use client"

import React, { Suspense } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { CheckCircle2 } from "lucide-react"
import { formatPrice } from "@/lib/utils"

function SuccessContent() {
  const params = useSearchParams()
  const orderId = params.get("id") || "—"
  const amount = Number(params.get("amount") || 0)

  return (
    <div className="max-w-md mx-auto px-4 py-16 text-center space-y-4">
      <div className="w-16 h-16 rounded-full bg-brand-soft text-brand-primary grid place-items-center mx-auto">
        <CheckCircle2 className="w-9 h-9" />
      </div>
      <h1 className="text-xl font-black text-brand-ink">سفارش شما با موفقیت ثبت شد</h1>
      <p className="text-xs text-brand-muted">
        شماره سفارش: <strong className="text-brand-ink font-mono">{orderId}</strong>
      </p>
      {amount > 0 && (
        <p className="text-sm font-extrabold text-brand-primary tabular-nums">
          مبلغ: {formatPrice(amount)} تومان
        </p>
      )}
      <div className="flex items-center justify-center gap-2 pt-3">
        <Link href="/account" className="h-10 px-4 rounded-xl bg-brand-primary text-white text-xs font-extrabold inline-flex items-center">
          مشاهده حساب کاربری
        </Link>
        <Link href="/products" className="h-10 px-4 rounded-xl border border-brand-line text-brand-ink text-xs font-bold inline-flex items-center">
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
