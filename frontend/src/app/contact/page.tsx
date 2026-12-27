"use client"

import React, { useEffect, useState } from "react"
import Link from "next/link"
import {
  ArrowLeftIcon,
  LocationIcon,
  MailIcon,
  PhoneIcon,
  ReceiptIcon,
  ShieldIcon,
} from "@/components/common/BrandIcons"
import { Breadcrumb } from "@/components/common/Breadcrumb"
import { PageHero } from "@/components/common/PageHero"
import { useAuth } from "@/context/AuthContext"
import { submitPartnerInquiry } from "@/lib/pcc/support"
import { isValidIranMobile, normalizePhone } from "@/lib/utils"

const TOPICS = [
  "درخواست همکاری و خرید عمده",
  "استعلام خرید عمده",
  "پرسش درباره محصول",
  "پیگیری سفارش",
  "سایر موارد",
]

export default function ContactPage() {
  const { token, user, isLoggedIn } = useAuth()
  const [firstName, setFirstName] = useState("")
  const [lastName, setLastName] = useState("")
  const [phone, setPhone] = useState("")
  const [topic, setTopic] = useState(TOPICS[0])
  const [message, setMessage] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState("")
  const [result, setResult] = useState<{
    ticketNumber?: string
    mode: "ticket" | "inquiry"
  } | null>(null)

  useEffect(() => {
    if (!isLoggedIn || !user) return
    if (user.firstName && !firstName) setFirstName(user.firstName)
    if (user.lastName && !lastName) setLastName(user.lastName)
    if (user.phone && !phone) setPhone(user.phone)
  }, [isLoggedIn, user, firstName, lastName, phone])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setResult(null)
    const effFirst = (isLoggedIn && user?.firstName ? user.firstName : firstName).trim()
    const effLast = (isLoggedIn && user?.lastName ? user.lastName : lastName).trim()
    const effPhone = isLoggedIn && user?.phone ? user.phone : phone
    if (effFirst.length < 2) {
      setError("نام را به‌درستی وارد کنید.")
      return
    }
    if (effLast.length < 2) {
      setError("نام خانوادگی را به‌درستی وارد کنید.")
      return
    }
    const fullName = `${effFirst} ${effLast}`.trim()
    const cleanPhone = normalizePhone(effPhone)
    if (!isValidIranMobile(cleanPhone)) {
      setError("لطفاً شماره موبایل معتبر ۱۱ رقمی (با ۰۹) وارد کنید.")
      return
    }
    if (message.trim().length < 5) {
      setError("لطفاً توضیح کوتاهی درباره درخواست خود بنویسید.")
      return
    }

    setSubmitting(true)
    try {
      const res = await submitPartnerInquiry({
        name: fullName,
        phone: cleanPhone,
        topic,
        message,
        token,
      })
      setResult(res)
      if (!isLoggedIn) {
        setFirstName("")
        setLastName("")
        setPhone("")
      }
      setMessage("")
    } catch (err) {
      setError(err instanceof Error ? err.message : "ثبت درخواست انجام نشد. لطفاً دوباره تلاش کنید.")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="max-w-site mx-auto px-3.5 lg:px-6 pt-5 lg:pt-7 pb-14">
      <Breadcrumb items={[{ label: "خانه", href: "/" }, { label: "تماس با ما و درخواست همکاری" }]} />

      <PageHero
        eyebrow="همراه شما از انتخاب تا سفارش"
        title="تماس با نورصادق"
        description="برای درخواست همکاری فروشگاهی، پرسش دربارهٔ محصولات، قیمت همکاری و هماهنگی سفارش، از راه‌های ارتباطی زیر یا فرم مقابل استفاده کنید."
        action={
          <a
            href="tel:02155501234"
            className="h-11 px-5 rounded-xl bg-brand-primary hover:bg-brand-primary-hover text-white text-xs font-extrabold inline-flex items-center gap-2 shadow-brand-btn transition-colors"
          >
            <PhoneIcon className="w-4 h-4" />
            <span>تماس تلفنی</span>
          </a>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] items-start gap-5">
        {/* ۴ کارت ارتباطی مطابق contact.html */}
        <section aria-label="راه‌های ارتباطی" className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <article className="min-h-[112px] p-4 rounded-[13px] border border-brand-line bg-white flex items-start gap-3">
            <span className="w-9 h-9 rounded-[10px] bg-[#EEF4FF] text-brand-primary grid place-items-center shrink-0">
              <PhoneIcon className="w-[17px] h-[17px]" />
            </span>
            <div className="flex flex-col gap-0.5 text-[11px]">
              <strong className="text-brand-ink text-xs font-extrabold">تماس تلفنی</strong>
              <a href="tel:02155501234" className="text-[#7D8BA0] hover:text-brand-primary font-semibold">
                ۰۲۱-۵۵۵۰۱۲۳۴
              </a>
              <span className="text-[#7D8BA0]">شنبه تا پنجشنبه، ۹ تا ۱۷</span>
            </div>
          </article>

          <article className="min-h-[112px] p-4 rounded-[13px] border border-brand-line bg-white flex items-start gap-3">
            <span className="w-9 h-9 rounded-[10px] bg-[#EEF4FF] text-brand-primary grid place-items-center shrink-0">
              <MailIcon className="w-[17px] h-[17px]" />
            </span>
            <div className="flex flex-col gap-0.5 text-[11px]">
              <strong className="text-brand-ink text-xs font-extrabold">ایمیل</strong>
              <a
                href="mailto:info@noorsadegh.ir"
                className="text-[#7D8BA0] hover:text-brand-primary font-semibold"
              >
                info@noorsadegh.ir
              </a>
              <span className="text-[#7D8BA0]">برای پرسش‌های همکاری و خرید</span>
            </div>
          </article>

          <article className="min-h-[112px] p-4 rounded-[13px] border border-brand-line bg-white flex items-start gap-3">
            <span className="w-9 h-9 rounded-[10px] bg-[#EEF4FF] text-brand-primary grid place-items-center shrink-0">
              <LocationIcon className="w-[17px] h-[17px]" />
            </span>
            <div className="flex flex-col gap-0.5 text-[11px]">
              <strong className="text-brand-ink text-xs font-extrabold">نشانی</strong>
              <span className="text-[#7D8BA0]">تهران، بازار بزرگ تهران</span>
              <span className="text-[#7D8BA0]">پیش از مراجعه، تلفنی هماهنگ کنید.</span>
            </div>
          </article>

          <article
            id="partner-inquiry"
            className="scroll-mt-36 min-h-[112px] p-4 rounded-[13px] border border-[#BFD5F5] bg-gradient-to-br from-[#F4F8FF] to-white flex items-start gap-3"
          >
            <span className="w-9 h-9 rounded-[10px] bg-brand-primary text-white grid place-items-center shrink-0">
              <ReceiptIcon className="w-[17px] h-[17px]" />
            </span>
            <div className="flex flex-col gap-0.5 text-[11px]">
              <strong className="text-brand-ink text-xs font-extrabold">همکاری فروشگاهی</strong>
              <span className="text-[#526780] leading-6">
                برای استعلام خرید عمده و دریافت شرایط همکاری فرم مقابل را ثبت کنید.
              </span>
              <Link href="/products" className="text-brand-primary font-extrabold hover:underline">
                مشاهده محصولات فروشگاه
              </Link>
            </div>
          </article>
        </section>

        {/* فرم درخواست همکاری / تماس متصل به PCC */}
        <section
          aria-labelledby="contact-form-title"
          className="p-5 lg:p-6 rounded-[15px] border border-brand-line bg-white shadow-[0_10px_28px_rgba(15,42,82,0.04)] space-y-4"
        >
          <div>
            <span className="text-[10.5px] font-extrabold text-brand-primary block">
              پشتیبانی و واحد فروش
            </span>
            <h2 id="contact-form-title" className="text-[18px] font-black text-brand-ink">
              درخواست همکاری و تماس
            </h2>
          </div>

          <div className="p-3 rounded-xl border border-[#DCE8F8] bg-[#F4F8FF] text-[#526780] text-[10.5px] leading-7 flex items-start gap-2">
            <ShieldIcon className="w-4 h-4 text-brand-primary shrink-0 mt-0.5" />
            <span>
              {isLoggedIn
                ? "درخواست شما به‌همراه موضوع و متن کامل توضیحات مستقیماً در سامانه پشتیبانی نورصادق ثبت می‌شود."
                : "این فرم به سامانه پشتیبانی نورصادق متصل است و درخواست شما با شماره پیگیری یکتا ثبت می‌شود. برای ارسال متن طولانی و پیگیری در پنل می‌توانید وارد حساب همکاران شوید."}
            </span>
          </div>

          {error && (
            <div role="alert" className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
              {error}
            </div>
          )}

          {result && (
            <div
              role="status"
              className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 space-y-1 leading-6"
            >
              <strong className="block font-black">درخواست شما با موفقیت ثبت شد.</strong>
              {result.ticketNumber && (
                <p>
                  شماره پیگیری:{" "}
                  <span dir="ltr" className="font-mono font-extrabold">
                    {result.ticketNumber}
                  </span>
                </p>
              )}
              <p className="text-emerald-800">
                تیم فروش و پشتیبانی نورصادق در اولین فرصت با شماره ثبت‌شده تماس می‌گیرد.
              </p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <label className="space-y-1 text-[11px] font-extrabold text-[#5F6F86]">
                <span>نام *</span>
                <input
                  required
                  autoComplete="given-name"
                  value={isLoggedIn && user?.firstName ? user.firstName : firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  readOnly={isLoggedIn}
                  disabled={isLoggedIn}
                  className={`w-full h-11 px-3 rounded-[9px] border border-[#E1E7F0] text-xs outline-none ${
                    isLoggedIn
                      ? "bg-[#F4F7FC] text-[#5B6B82] cursor-not-allowed"
                      : "focus:border-[#9BB9E2]"
                  }`}
                />
              </label>

              <label className="space-y-1 text-[11px] font-extrabold text-[#5F6F86]">
                <span>نام خانوادگی *</span>
                <input
                  required
                  autoComplete="family-name"
                  value={isLoggedIn && user?.lastName ? user.lastName : lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  readOnly={isLoggedIn}
                  disabled={isLoggedIn}
                  className={`w-full h-11 px-3 rounded-[9px] border border-[#E1E7F0] text-xs outline-none ${
                    isLoggedIn
                      ? "bg-[#F4F7FC] text-[#5B6B82] cursor-not-allowed"
                      : "focus:border-[#9BB9E2]"
                  }`}
                />
              </label>

              <label className="sm:col-span-2 space-y-1 text-[11px] font-extrabold text-[#5F6F86]">
                <span>شماره موبایل *</span>
                <input
                  required
                  dir="ltr"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  value={isLoggedIn && user?.phone ? user.phone : phone}
                  onChange={(e) => setPhone(e.target.value)}
                  readOnly={isLoggedIn}
                  disabled={isLoggedIn}
                  placeholder="09121234567"
                  className={`w-full h-11 px-3 rounded-[9px] border border-[#E1E7F0] text-xs text-left outline-none ${
                    isLoggedIn
                      ? "bg-[#F4F7FC] text-[#5B6B82] cursor-not-allowed"
                      : "focus:border-[#9BB9E2]"
                  }`}
                />
              </label>

              <label className="sm:col-span-2 space-y-1 text-[11px] font-extrabold text-[#5F6F86]">
                <span>موضوع درخواست</span>
                <select
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="w-full h-11 px-3 rounded-[9px] border border-[#E1E7F0] bg-white text-xs outline-none focus:border-[#9BB9E2]"
                >
                  {TOPICS.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </label>

              <label className="sm:col-span-2 space-y-1 text-[11px] font-extrabold text-[#5F6F86]">
                <span>توضیحات *</span>
                <textarea
                  required
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="نام فروشگاه، شهر و اقلام موردنظر برای خرید عمده را بنویسید..."
                  className="w-full p-3 rounded-[9px] border border-[#E1E7F0] text-xs outline-none focus:border-[#9BB9E2]"
                />
              </label>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full sm:w-auto h-11 px-6 rounded-xl bg-brand-primary hover:bg-brand-primary-hover text-white text-xs font-extrabold inline-flex items-center justify-center gap-2 disabled:opacity-50 shadow-brand-btn"
            >
              <span>{submitting ? "در حال ثبت درخواست..." : "ثبت درخواست همکاری"}</span>
              <ArrowLeftIcon className="w-4 h-4" />
            </button>
          </form>
        </section>
      </div>
    </div>
  )
}
