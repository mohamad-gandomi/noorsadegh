import React from "react"
import { Clock, Mail, MapPin, Phone } from "lucide-react"

export default function ContactPage() {
  return (
    <div className="max-w-site mx-auto px-3.5 lg:px-6 pt-5 lg:pt-8 space-y-6">
      <div>
        <span className="text-[11px] font-extrabold text-brand-primary block">همکاری و پشتیبانی</span>
        <h1 className="text-[22px] lg:text-[28px] font-black text-brand-ink">تماس با نورصادق</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {[
          { icon: Phone, label: "تماس تلفنی", val: "۰۲۱-۵۵۵۰۱۲۳۴" },
          { icon: Mail, label: "ایمیل", val: "info@noorsadegh.ir" },
          { icon: MapPin, label: "نشانی", val: "تهران، بازار بزرگ تهران" },
          { icon: Clock, label: "ساعات پاسخ‌گویی", val: "شنبه تا پنجشنبه، ۹ تا ۱۷" },
        ].map((item) => {
          const Icon = item.icon
          return (
            <div key={item.label} className="p-4 rounded-card border border-brand-line bg-white flex items-center gap-3">
              <span className="w-10 h-10 rounded-xl bg-brand-soft text-brand-primary grid place-items-center shrink-0">
                <Icon className="w-5 h-5" />
              </span>
              <div>
                <small className="block text-[10.5px] text-brand-muted">{item.label}</small>
                <strong className="text-xs font-extrabold text-brand-ink">{item.val}</strong>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
