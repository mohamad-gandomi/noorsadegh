"use client"

import React, { Suspense, useEffect, useState } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import {
  ArrowLeftIcon,
  CheckCircleIcon,
  HeadsetIcon,
  ShieldIcon,
  UserIcon,
} from "@/components/common/BrandIcons"
import { useAuth } from "@/context/AuthContext"
import { Breadcrumb } from "@/components/common/Breadcrumb"
import { isValidIranMobile, latinDigits } from "@/lib/utils"

function LoginContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const redirect = searchParams.get("redirect") || "/account"
  const { sendOtp, verifyOtp, updateProfile, loginWithPassword, isLoggedIn } = useAuth()

  useEffect(() => {
    if (isLoggedIn) {
      router.replace(redirect)
    }
  }, [isLoggedIn, router, redirect])

  const [mode, setMode] = useState<"otp" | "password">("password")
  const [step, setStep] = useState<1 | 2 | 3>(1)

  // OTP state
  const [phone, setPhone] = useState("")
  const [code, setCode] = useState("")
  const [devCode, setDevCode] = useState("")
  const [firstName, setFirstName] = useState("")
  const [lastName, setLastName] = useState("")
  const [countdown, setCountdown] = useState(0)

  // Password state (matching Reza login.html)
  const [identifier, setIdentifier] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [remember, setRemember] = useState(true)

  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (countdown <= 0) return
    const timer = setInterval(() => setCountdown((c) => c - 1), 1000)
    return () => clearInterval(timer)
  }, [countdown])

  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!identifier.trim() || !password) {
      setError("شماره موبایل یا ایمیل و رمز عبور را وارد کنید.")
      return
    }
    setBusy(true)
    setError("")
    try {
      await loginWithPassword(identifier, password)
      router.push(redirect)
    } catch (err) {
      setError(err instanceof Error ? err.message : "نام کاربری یا رمز عبور نامعتبر است.")
    } finally {
      setBusy(false)
    }
  }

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
      setError(err instanceof Error ? err.message : "ارسال کد تأیید ناموفق بود.")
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
      setError(err instanceof Error ? err.message : "کد تأیید نامعتبر است.")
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
      setError(err instanceof Error ? err.message : "ذخیره اطلاعات ناموفق بود.")
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="max-w-site mx-auto px-3.5 lg:px-6 pt-5 lg:pt-7 pb-14">
      <Breadcrumb items={[{ label: "خانه", href: "/" }, { label: "ورود همکاران" }]} />

      <section
        aria-labelledby="login-title"
        className="max-w-[1010px] mx-auto mt-2 grid grid-cols-1 md:grid-cols-[minmax(0,0.94fr)_minmax(0,1.06fr)] items-stretch gap-5"
      >
        {/* کارت فرم ورود (راست در RTL) */}
        <div className="p-6 lg:p-9 rounded-[19px] border border-[#E4EAF3] bg-white shadow-[0_18px_48px_rgba(18,47,90,0.085)] flex flex-col">
          <div className="mb-4">
            <span className="text-[11px] font-extrabold text-brand-primary block mb-0.5">
              ورود امن
            </span>
            <h2 id="login-title" className="text-[22px] lg:text-[26px] font-black text-brand-ink">
              ورود به حساب همکاران
            </h2>
            <p className="text-[11.5px] text-[#7D8BA0] mt-1">
              با ایمیل و رمز عبور یا با کد تأیید پیامکی وارد شوید.
            </p>
          </div>

          {/* تب انتخاب روش ورود */}
          <div className="mb-4 p-1 rounded-xl bg-[#F2F6FC] border border-[#E1E8F2] grid grid-cols-2 gap-1 text-xs font-extrabold">
            <button
              type="button"
              onClick={() => {
                setMode("password")
                setError("")
              }}
              className={`h-9 rounded-lg transition-all ${
                mode === "password"
                  ? "bg-white text-brand-primary shadow-sm"
                  : "text-[#6D7E96] hover:text-brand-ink"
              }`}
            >
              ایمیل / رمز عبور
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("otp")
                setError("")
              }}
              className={`h-9 rounded-lg transition-all ${
                mode === "otp"
                  ? "bg-white text-brand-primary shadow-sm"
                  : "text-[#6D7E96] hover:text-brand-ink"
              }`}
            >
              کد پیامکی (OTP)
            </button>
          </div>

          <div className="mb-4 p-2.5 rounded-xl border border-[#DCE8F8] bg-[#F4F8FF] text-[#526780] text-[10px] leading-6 flex items-start gap-2">
            <ShieldIcon className="w-4 h-4 text-brand-primary shrink-0 mt-0.5" />
            <span>احراز هویت به‌صورت مستقیم به سامانه کاربری نورصادق متصل است.</span>
          </div>

          {error && (
            <p
              role="alert"
              className="mb-3 p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700"
            >
              {error}
            </p>
          )}

          {mode === "password" ? (
            <form onSubmit={handlePasswordLogin} className="space-y-3.5">
              <label className="block space-y-1 text-[11px] font-extrabold text-[#5F6F86]">
                <span>شماره موبایل یا ایمیل</span>
                <input
                  type="text"
                  dir="ltr"
                  autoComplete="username"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="09121234567 یا email@example.com"
                  className="w-full h-11 px-3 rounded-[9px] border border-[#E1E7F0] text-xs text-left outline-none focus:border-[#9BB9E2]"
                />
              </label>

              <div className="space-y-1">
                <label htmlFor="loginPassword" className="block text-[11px] font-extrabold text-[#5F6F86]">
                  رمز عبور
                </label>
                <div className="h-11 pr-3 pl-1.5 rounded-[9px] border border-[#E1E7F0] bg-white flex items-center gap-1.5 focus-within:border-[#9BB9E2] focus-within:ring-2 focus-within:ring-brand-primary/10">
                  <input
                    id="loginPassword"
                    type={showPassword ? "text" : "password"}
                    dir="ltr"
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="رمز عبور حساب همکاران"
                    className="flex-1 min-w-0 h-full text-xs text-left outline-none bg-transparent"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-pressed={showPassword}
                    className="h-8 px-2.5 rounded-[7px] bg-[#F1F6FD] text-brand-primary text-[10.5px] font-extrabold shrink-0"
                  >
                    {showPassword ? "مخفی" : "نمایش"}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 text-[11px] text-[#76869C]">
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={remember}
                    onChange={(e) => setRemember(e.target.checked)}
                    className="w-4 h-4 accent-brand-primary"
                  />
                  <span>مرا به خاطر بسپار</span>
                </label>
                <Link href="/contact#partner-inquiry" className="text-brand-primary font-bold hover:underline">
                  بازیابی رمز عبور
                </Link>
              </div>

              <button
                type="submit"
                disabled={busy}
                className="w-full h-11 rounded-xl bg-brand-primary hover:bg-brand-primary-hover text-white text-xs font-extrabold inline-flex items-center justify-center gap-1.5 disabled:opacity-50 shadow-brand-btn"
              >
                <span>{busy ? "در حال ورود..." : "ورود به حساب"}</span>
                <ArrowLeftIcon className="w-4 h-4" />
              </button>
            </form>
          ) : step === 1 ? (
            <form onSubmit={handleSendOtp} className="space-y-3.5">
              <label className="block space-y-1 text-[11px] font-extrabold text-[#5F6F86]">
                <span>شماره موبایل</span>
                <input
                  type="tel"
                  dir="ltr"
                  inputMode="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="09121234567"
                  className="w-full h-11 px-3 rounded-[9px] border border-[#E1E7F0] text-left font-mono text-sm outline-none focus:border-[#9BB9E2]"
                />
              </label>
              <button
                type="submit"
                disabled={busy}
                className="w-full h-11 rounded-xl bg-brand-primary hover:bg-brand-primary-hover text-white text-xs font-extrabold inline-flex items-center justify-center gap-1.5 disabled:opacity-50 shadow-brand-btn"
              >
                <span>{busy ? "در حال ارسال..." : "دریافت کد تأیید پیامکی"}</span>
                <ArrowLeftIcon className="w-4 h-4" />
              </button>
            </form>
          ) : step === 2 ? (
            <form onSubmit={handleVerify} className="space-y-3.5">
              <p className="text-xs text-[#6F7F96]">
                کد تأیید به شماره{" "}
                <span dir="ltr" className="font-mono font-bold text-brand-ink">
                  {phone}
                </span>{" "}
                ارسال شد.
              </p>
              {devCode && (
                <p className="p-2 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-800">
                  کد آزمایشی: <strong>{devCode}</strong>
                </p>
              )}
              <input
                type="text"
                dir="ltr"
                inputMode="numeric"
                maxLength={6}
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="— — — — —"
                className="w-full h-11 px-3 rounded-[9px] border border-[#E1E7F0] text-center font-mono text-lg font-black tracking-[0.4em] outline-none focus:border-[#9BB9E2]"
              />
              <button
                type="submit"
                disabled={busy}
                className="w-full h-11 rounded-xl bg-brand-primary text-white text-xs font-extrabold disabled:opacity-50"
              >
                {busy ? "در حال بررسی..." : "تأیید و ادامه"}
              </button>
              <div className="flex items-center justify-between text-[11px]">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="text-brand-primary font-bold"
                >
                  ویرایش شماره
                </button>
                {countdown > 0 ? (
                  <span className="text-brand-muted tabular-nums">
                    ارسال مجدد تا {countdown.toLocaleString("fa-IR")} ثانیه
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={handleSendOtp}
                    className="text-brand-primary font-bold"
                  >
                    ارسال مجدد کد
                  </button>
                )}
              </div>
            </form>
          ) : (
            <form onSubmit={handleProfile} className="space-y-3.5">
              <p className="text-xs text-[#6F7F96]">
                برای صدور دقیق‌تر فاکتور، نام و نام خانوادگی خود را ثبت کنید.
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="نام"
                  className="h-10 px-3 rounded-[9px] border border-[#E1E7F0] text-xs outline-none focus:border-[#9BB9E2]"
                />
                <input
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="نام خانوادگی"
                  className="h-10 px-3 rounded-[9px] border border-[#E1E7F0] text-xs outline-none focus:border-[#9BB9E2]"
                />
              </div>
              <button
                type="submit"
                disabled={busy}
                className="w-full h-11 rounded-xl bg-brand-primary text-white text-xs font-extrabold"
              >
                ذخیره و ورود
              </button>
              <button
                type="button"
                onClick={() => router.push(redirect)}
                className="w-full text-[11px] font-bold text-brand-muted hover:text-brand-ink"
              >
                بعداً تکمیل می‌کنم
              </button>
            </form>
          )}

          <div className="mt-auto pt-5 border-t border-[#EDF1F6] flex items-start gap-2 text-[10.5px] text-[#8491A3] leading-6">
            <HeadsetIcon className="w-4 h-4 text-brand-primary shrink-0 mt-0.5" />
            <span>
              برای ساخت حساب همکاری یا بازیابی دسترسی، با{" "}
              <Link href="/contact#partner-inquiry" className="text-brand-primary font-extrabold hover:underline">
                پشتیبانی نورصادق
              </Link>{" "}
              تماس بگیرید.
            </span>
          </div>
        </div>

        {/* پنل معرفی آبی (چپ در RTL) مطابق login.html */}
        <div
          className="relative isolate min-h-[340px] md:min-h-[470px] p-7 lg:p-10 overflow-hidden rounded-[19px] border border-[#173F7D] text-white flex flex-col shadow-[0_18px_48px_rgba(15,49,99,0.16)]"
          style={{
            background:
              "radial-gradient(circle at 14% 10%, rgba(92,154,238,0.27), transparent 37%), linear-gradient(150deg, #112F5F, #06489F)",
          }}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -z-10 -left-[92px] -bottom-[132px] w-[310px] h-[310px] rounded-full border border-white/15 shadow-[0_0_0_24px_rgba(255,255,255,0.035),0_0_0_51px_rgba(255,255,255,0.025)]"
          />

          <span className="w-[52px] h-[52px] mb-5 rounded-[15px] border border-white/20 bg-white/12 grid place-items-center">
            <UserIcon className="w-6 h-6" />
          </span>

          <span className="text-[11px] font-extrabold text-[#BAD6FE]">پنل همکاران نورصادق</span>
          <h1 className="mt-0.5 text-[28px] lg:text-[34px] font-black leading-tight">
            خوش آمدید
          </h1>
          <p className="mt-2 max-w-[370px] text-[12px] leading-8 text-white/75">
            برای دسترسی به حساب همکاری، مشاهده سوابق سفارش و ارتباط مستقیم با تیم فروش، اطلاعات ورود خود را وارد کنید.
          </p>

          <ul className="mt-6 space-y-3 text-[11.5px] text-white/90">
            {[
              "پیگیری درخواست‌ها و سفارش‌ها",
              "دسترسی سریع به محصولات همکاری",
              "هماهنگی مستقیم با پشتیبانی و فروش",
            ].map((item) => (
              <li key={item} className="flex items-center gap-2.5">
                <span className="w-5 h-5 rounded-full bg-white/15 text-[#DBE9FC] grid place-items-center shrink-0">
                  <CheckCircleIcon className="w-3.5 h-3.5" />
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <div className="mt-auto pt-6 flex items-center justify-between flex-wrap gap-2 text-[11px] text-white/75">
            <span>هنوز همکار نورصادق نیستید؟</span>
            <Link
              href="/contact#partner-inquiry"
              className="inline-flex items-center gap-1.5 text-white font-extrabold hover:underline"
            >
              <span>درخواست همکاری</span>
              <ArrowLeftIcon className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>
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
