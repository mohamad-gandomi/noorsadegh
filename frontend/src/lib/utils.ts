import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * تبدیل ارقام فارسی و عربی به ارقام لاتین برای ارسال ایمن به APIهای PCC
 */
export function latinDigits(value: string): string {
  return value.replace(/[۰-۹٠-٩]/g, (digit) => {
    const code = digit.charCodeAt(0)
    return String(code >= 0x6f0 ? code - 0x6f0 : code - 0x660)
  })
}

export function normalizePhone(value: string): string {
  return latinDigits(value).replace(/[\s\-()]/g, "")
}

export function isValidIranMobile(value: string): boolean {
  return /^09\d{9}$/.test(normalizePhone(value))
}

/**
 * گرد کردن عدد صحیح برای ارزهای بدون اعشار (تومان/ریال) — جلوگیری از خطای non-integer amount در درگاه
 */
export function roundCurrencyAmount(amount: number): number {
  if (!Number.isFinite(amount)) return 0
  return Math.round(amount)
}

export function formatNumber(value: number): string {
  return roundCurrencyAmount(value).toLocaleString("fa-IR")
}

export function formatPrice(value: number): string {
  return formatNumber(value)
}

/**
 * تبدیل تاریخ شمسی YYYY/MM/DD به ISO UTC برای ثبت در پروفایل PCC
 */
export function jalaliToISODate(value: string): string {
  const [year, month, day] = latinDigits(value).split("/").map(Number)
  if (!year || !month || !day) throw new Error("تاریخ شمسی کامل نیست")
  const formatter = new Intl.DateTimeFormat("en-US-u-ca-persian", {
    timeZone: "UTC",
    year: "numeric",
    month: "numeric",
    day: "numeric",
  })
  const start = Date.UTC(year + 621, 2, 19)
  for (let offset = 0; offset < 370; offset++) {
    const date = new Date(start + offset * 86400000)
    const parts = Object.fromEntries(
      formatter.formatToParts(date).map((item) => [item.type, Number(item.value)])
    )
    if (parts.year === year && parts.month === month && parts.day === day) {
      return date.toISOString().slice(0, 10)
    }
  }
  throw new Error("تاریخ شمسی معتبر نیست")
}

/**
 * ساخت کلید یکتا (۳۲ بایت تصادفی رمزنگاری‌شده = ۶۴ کاراکتر هگز) برای جلوگیری از ثبت تکراری سفارش در checkout
 */
export function createIdempotencyKey(): string {
  if (typeof crypto === "undefined" || typeof crypto.getRandomValues !== "function") {
    throw new Error("مرورگر شما از تولید کلید امن جلوگیری می‌کند.")
  }
  return Array.from(crypto.getRandomValues(new Uint8Array(32)))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("")
}
