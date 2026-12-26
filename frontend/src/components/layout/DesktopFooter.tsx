import React from "react"
import Link from "next/link"
import Image from "next/image"
import {
  ClockIcon,
  InstagramIcon,
  LocationIcon,
  MailIcon,
  PhoneIcon,
  ShieldIcon,
} from "@/components/common/BrandIcons"

export function DesktopFooter() {
  return (
    <footer className="bg-brand-deep text-white/80">
      <div className="w-[min(100%-48px,1240px)] mx-auto pt-[48px] pb-[38px] grid grid-cols-[1.45fr_0.8fr_0.8fr_1.15fr] gap-[55px]">
        <div>
          <Link href="/" className="inline-flex items-center gap-2.5">
            <span className="w-[70px] h-[40px] relative shrink-0">
              <Image
                src="/images/logo22.png"
                alt="لوگوی نورصادق"
                fill
                sizes="70px"
                className="object-contain brightness-0 invert"
              />
            </span>
            <span className="flex flex-col leading-tight">
              <strong className="text-white text-[20px] font-black">نورصادق</strong>
              <small className="text-[#A7BCD9] text-[9.5px]">
                تولید و پخش لوازم ریز آشپزخانه
              </small>
            </span>
          </Link>
          <p className="mt-4 max-w-[300px] text-[11.5px] leading-8 text-[#9EB0C9]">
            تجربه‌ای مطمئن در تأمین محصولات پلاستیکی خانه و آشپزخانه؛ همراه فروشگاه‌ها و همکاران در سراسر ایران.
          </p>
          <div className="flex gap-2 mt-4">
            <Link
              href="/contact"
              aria-label="اینستاگرام"
              className="w-8 h-8 rounded-[9px] border border-white/15 grid place-items-center text-[#B8C9DF] hover:bg-brand-primary hover:border-brand-primary hover:text-white transition-colors"
            >
              <InstagramIcon className="w-4 h-4" />
            </Link>
            <a
              href="tel:02155501234"
              aria-label="تماس تلفنی"
              className="w-8 h-8 rounded-[9px] border border-white/15 grid place-items-center text-[#B8C9DF] hover:bg-brand-primary hover:border-brand-primary hover:text-white transition-colors"
            >
              <PhoneIcon className="w-4 h-4" />
            </a>
            <a
              href="mailto:info@noorsadegh.ir"
              aria-label="ایمیل"
              className="w-8 h-8 rounded-[9px] border border-white/15 grid place-items-center text-[#B8C9DF] hover:bg-brand-primary hover:border-brand-primary hover:text-white transition-colors"
            >
              <MailIcon className="w-4 h-4" />
            </a>
          </div>
        </div>

        <div className="flex flex-col gap-2 text-[11px] text-[#9EB0C9]">
          <h3 className="text-white text-[13.5px] font-extrabold mb-1.5">دسترسی سریع</h3>
          <Link href="/products" className="hover:text-white transition-colors">فروشگاه</Link>
          <Link href="/products?sort=popular" className="hover:text-white transition-colors">پرفروش‌ترین‌ها</Link>
          <Link href="/contact#partner-inquiry" className="hover:text-white transition-colors">درخواست همکاری</Link>
          <Link href="/blog" className="hover:text-white transition-colors">مجله نورصادق</Link>
        </div>

        <div className="flex flex-col gap-2 text-[11px] text-[#9EB0C9]">
          <h3 className="text-white text-[13.5px] font-extrabold mb-1.5">راهنمای خرید</h3>
          <Link href="/cart" className="hover:text-white transition-colors">سبد خرید</Link>
          <Link href="/checkout" className="hover:text-white transition-colors">ثبت درخواست سفارش</Link>
          <Link href="/auth/login" className="hover:text-white transition-colors">ورود همکاران</Link>
          <Link href="/contact" className="hover:text-white transition-colors">سؤالات و پشتیبانی</Link>
        </div>

        <div className="flex flex-col gap-2.5 text-[11px] text-[#9EB0C9]">
          <h3 className="text-white text-[13.5px] font-extrabold mb-1">راه‌های ارتباطی</h3>
          <a href="tel:02155501234" className="inline-flex items-center gap-2 hover:text-white transition-colors">
            <PhoneIcon className="w-3.5 h-3.5 text-[#82A9E0]" /> ۰۲۱-۵۵۵۰۱۲۳۴
          </a>
          <a href="mailto:info@noorsadegh.ir" className="inline-flex items-center gap-2 hover:text-white transition-colors">
            <MailIcon className="w-3.5 h-3.5 text-[#82A9E0]" /> info@noorsadegh.ir
          </a>
          <span className="inline-flex items-center gap-2">
            <LocationIcon className="w-3.5 h-3.5 text-[#82A9E0]" /> تهران، بازار بزرگ تهران
          </span>
          <span className="inline-flex items-center gap-2">
            <ClockIcon className="w-3.5 h-3.5 text-[#82A9E0]" /> شنبه تا پنجشنبه، ۹ تا ۱۷
          </span>

          <div className="mt-2 p-2.5 rounded-[13px] border border-[#C5D8F3]/20 bg-white/[0.055] grid grid-cols-[72px_minmax(0,1fr)] items-center gap-3">
            <div className="min-h-[70px] rounded-[10px] border border-dashed border-[#B8CBE6] bg-[#F7F9FC] text-[#50647F] flex flex-col items-center justify-center gap-1 text-[9px] font-extrabold">
              <ShieldIcon className="w-5 h-5 text-brand-primary" />
              <span>اینماد</span>
            </div>
            <div>
              <strong className="text-white text-[10.5px] font-extrabold block">
                نماد اعتماد الکترونیکی
              </strong>
              <small className="text-[#9EB0C9] text-[9px] leading-relaxed">
                نشان رسمی اینماد پس از دریافت در این بخش قرار می‌گیرد.
              </small>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-site mx-auto px-6 min-h-[48px] border-t border-white/10 flex items-center justify-between text-[10.5px] text-[#7F94B1]">
        <span>© ۱۴۰۵ نورصادق. تمامی حقوق محفوظ است.</span>
        <span>
          با افتخار، همراه کسب‌وکارهای ایرانی <b className="text-[#8FB9F1]">✦</b>
        </span>
      </div>
    </footer>
  )
}
