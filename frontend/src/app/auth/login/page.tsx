"use client"

import React, { Suspense, useEffect, useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { useRouter, useSearchParams } from "next/navigation"
import { ArrowRight } from "lucide-react"
import { useAuth } from "@/context/AuthContext"
import { isValidIranMobile, latinDigits } from "@/lib/utils"

function LoginContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const redirect = searchParams.get("redirect") || "/"
  const { sendOtp, verifyOtp, updateProfile } = useAuth()

  const [step, setStep] = useState<1 | 2 | 3>(1)
  const [phone, setPhone] = useState("")
  const [code, setCode] = useState("")
  const [devCode, setDevCode] = useState("")
  const [firstName, setFirstName] = useState("")
  const [lastName, setLastName] = useState("")
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)
  const [countdown, setCountdown] = useState(0)

  useEffect(() => {
    if (countdown <= 0) return
    const timer = setInterval(() => setCountdown((c) => c - 1), 1000)
    return () => clearInterval(timer)
  }, [countdown])

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!isValidIranMobile(phone)) {
      setError("لطفاً شماره موبایل معتبر ۱۱ رقمی (با ۰۹) وارد کنید.")
      return
    }
    setBusy(true)
    setError("")
    try {
      const res = await sendOtp(phone)
      setDevCode(res.devCode || "")
      setCountdown(60)
      setStep(2)
    } catch (err) {
      setError(err instanceof Error ? err.message : "ارسال کد تأیید ناموفق بود")
    } finally {
      setBusy(false)
    }
  }

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault()
    const clean = latinDigits(code).trim()
    if (clean.length < 4) {
      setError("کد تأیید را کامل وارد کنید.")
      return
    }
    setBusy(true)
    setError("")
    try {
      await verifyOtp(clean)
      setStep(3)
    } catch (err) {
      setError(err instanceof Error ? err.message : "کد تأیید نامعتبر است")
    } finally {
      setBusy(false)
    }
  }

  const handleProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError("")
    try {
      await updateProfile({ firstName, lastName })
      router.push(redirect)
    } catch (err) {
      setError(err instanceof Error ? err.message : "ذخیره اطلاعات ناموفق بود")
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="min-h-dvh bg-brand-pale flex flex-col justify-center px-4 py-8">
      <div className="w-full max-w-md mx-auto bg-white rounded-[22px] border border-brand-line p-6 shadow-brand space-y-5">
        <div className="flex items-center justify-between">
          <Link href="/" className="inline-flex items-center gap-1 text-xs font-bold text-brand-muted hover:text-brand-primary">
            <ArrowRight className="w-4 h-4" />
            <span>بازگشت</span>
          </Link>
          <div className="relative w-14 h-8">
            <Image src="/images/logo22.png" alt="نورصادق" fill sizes="56px" className="object-contain" />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-1.5">
          {[1, 2, 3].map((i) => (
            <div key={i} className={`h-1 rounded-full ${i <= step ? "bg-brand-primary" : "bg-brand-line"}`} />
          ))}
        </div>

        {error && (
          <p role="alert" className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
            {error}
          </p>
        )}

        {step === 1 && (
          <form onSubmit={handleSendOtp} className="space-y-4">
            <div>
              <h1 className="text-lg font-black text-brand-ink">ورود به حساب نورصادق</h1>
              <p className="text-xs text-brand-muted mt-1">
                برای ورود یا ساخت حساب همکاران، شماره موبایل خود را وارد کنید.
              </p>
            </div>
            <input
              type="tel"
              dir="ltr"
              inputMode="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="09121234567"
              className="w-full h-12 px-4 rounded-xl border border-brand-line text-left font-mono text-sm outline-none focus:border-brand-primary"
              autoFocus
            />
            <button
              type="submit"
              disabled={busy}
              className="w-full h-12 rounded-xl bg-brand-primary hover:bg-brand-primary-hover text-white text-sm font-extrabold disabled:opacity-50"
            >
              {busy ? "در حال ارسال..." : "دریافت کد تأیید پیامکی"}
            </button>
          </form>
        )}

        {step === 2 && (
          <form onSubmit={handleVerify} className="space-y-4">
            <div>
              <h1 className="text-lg font-black text-brand-ink">کد تأیید را وارد کنید</h1>
              <p className="text-xs text-brand-muted mt-1">
                کد به شماره <span dir="ltr" className="font-mono font-bold text-brand-ink">{phone}</span> ارسال شد.
              </p>
              {devCode && (
                <p className="mt-2 p-2 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-800">
                  کد آزمایشی: <strong>{devCode}</strong>
                </p>
              )}
            </div>
            <input
              type="text"
              dir="ltr"
              inputMode="numeric"
              maxLength={6}
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="— — — — —"
              className="w-full h-12 px-4 rounded-xl border border-brand-line text-center font-mono text-xl font-black tracking-[0.4em] outline-none focus:border-brand-primary"
              autoFocus
            />
            <button
              type="submit"
              disabled={busy}
              className="w-full h-12 rounded-xl bg-brand-primary hover:bg-brand-primary-hover text-white text-sm font-extrabold disabled:opacity-50"
            >
              {busy ? "در حال بررسی..." : "تأیید و ادامه"}
            </button>
            <div className="flex items-center justify-between text-xs">
              <button type="button" onClick={() => setStep(1)} className="text-brand-primary font-bold">
                ویرایش شماره
              </button>
              {countdown > 0 ? (
                <span className="text-brand-muted tabular-nums">
                  ارسال مجدد تا {countdown.toLocaleString("fa-IR")} ثانیه
                </span>
              ) : (
                <button type="button" onClick={handleSendOtp} className="text-brand-primary font-bold">
                  ارسال مجدد کد
                </button>
              )}
            </div>
          </form>
        )}

        {step === 3 && (
          <form onSubmit={handleProfile} className="space-y-4">
            <div>
              <h1 className="text-lg font-black text-brand-ink">تکمیل مشخصات</h1>
              <p className="text-xs text-brand-muted mt-1">
                برای صدور فاکتور دقیق‌تر، نام و نام خانوادگی خود را ثبت کنید.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <input
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder="نام"
                className="h-11 px-3 rounded-xl border border-brand-line text-xs outline-none focus:border-brand-primary"
              />
              <input
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                placeholder="نام خانوادگی"
                className="h-11 px-3 rounded-xl border border-brand-line text-xs outline-none focus:border-brand-primary"
              />
            </div>
            <button
              type="submit"
              disabled={busy}
              className="w-full h-11 rounded-xl bg-brand-primary text-white text-sm font-extrabold"
            >
              ذخیره و ورود
            </button>
            <button
              type="button"
              onClick={() => router.push(redirect)}
              className="w-full text-xs font-bold text-brand-muted hover:text-brand-ink"
            >
              بعداً تکمیل می‌کنم
            </button>
          </form>
        )}
      </div>
    </div>
  )
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center text-xs">در حال بارگذاری...</div>}>
      <LoginContent />
    </Suspense>
  )
}
