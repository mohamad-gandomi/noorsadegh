"use client"

import React, { useEffect, useRef, useState } from "react"
import { Copy, FileText, Upload, X } from "lucide-react"
import { toast } from "sonner"
import type { PaymentGateway } from "@/types/store"
import { validateReceiptFile } from "@/lib/pcc/receipts"

function formatCardNumber(raw: string): string {
  const digits = raw.replace(/\D/g, "")
  if (digits.length === 16) return digits.replace(/(\d{4})(?=\d)/g, "$1-")
  return raw
}

interface ReceiptUploadBoxProps {
  gateway?: PaymentGateway | null
  file: File | null
  trackingNumber: string
  onFileChange: (file: File | null) => void
  onTrackingChange: (val: string) => void
  error?: string
  compact?: boolean
}

export function ReceiptUploadBox({
  gateway,
  file,
  trackingNumber,
  onFileChange,
  onTrackingChange,
  error,
  compact = false,
}: ReceiptUploadBoxProps) {
  const inputRef = useRef<HTMLInputElement | null>(null)
  const [localError, setLocalError] = useState("")
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)

  useEffect(() => {
    if (!file || !file.type.startsWith("image/")) {
      setPreviewUrl(null)
      return
    }
    const url = URL.createObjectURL(file)
    setPreviewUrl(url)
    return () => URL.revokeObjectURL(url)
  }, [file])

  const handleSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0] || null
    if (!selected) return
    const validationError = validateReceiptFile(selected)
    if (validationError) {
      setLocalError(validationError)
      if (inputRef.current) inputRef.current.value = ""
      return
    }
    setLocalError("")
    onFileChange(selected)
  }

  const clearFile = () => {
    setLocalError("")
    onFileChange(null)
    if (inputRef.current) inputRef.current.value = ""
  }

  const hasBankDetails = Boolean(gateway?.cardNumber || gateway?.iban || gateway?.cardholder)
  const displayError = error || localError

  return (
    <div
      className={`rounded-xl border border-[#C7DBF6] bg-[#F4F8FF] space-y-3 ${
        compact ? "p-3" : "p-4"
      }`}
    >
      <div className="space-y-1 text-xs">
        <strong className="text-brand-ink font-black block">
          اطلاعات کارت‌به‌کارت و فیش واریزی
        </strong>
        {hasBankDetails ? (
          <div className="p-2.5 rounded-lg bg-white border border-[#DCE8F8] space-y-1.5 text-[11.5px]">
            {gateway?.cardNumber && (
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#6F7F96]">شماره کارت:</span>
                <div className="inline-flex items-center gap-1.5">
                  <strong dir="ltr" className="font-mono text-brand-primary font-black tracking-wider">
                    {formatCardNumber(gateway.cardNumber)}
                  </strong>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(gateway.cardNumber || "")
                      toast.success("شماره کارت کپی شد")
                    }}
                    aria-label="کپی شماره کارت"
                    className="w-6 h-6 rounded-md bg-[#EEF4FF] text-brand-primary grid place-items-center hover:bg-brand-primary hover:text-white transition-colors"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
            {gateway?.cardholder && (
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#6F7F96]">به‌نام:</span>
                <strong className="text-brand-ink font-bold">{gateway.cardholder}</strong>
              </div>
            )}
            {gateway?.iban && (
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#6F7F96]">شبا:</span>
                <div className="inline-flex items-center gap-1.5">
                  <strong dir="ltr" className="font-mono text-[10.5px] text-brand-ink font-bold">
                    {gateway.iban}
                  </strong>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(gateway.iban || "")
                      toast.success("شماره شبا کپی شد")
                    }}
                    aria-label="کپی شماره شبا"
                    className="w-6 h-6 rounded-md bg-[#EEF4FF] text-brand-primary grid place-items-center hover:bg-brand-primary hover:text-white transition-colors"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <p className="text-[11px] text-[#526780] leading-6">
            اطلاعات کارت هنوز در داشبورد مدیریت تنظیم نشده است. پس از ثبت شماره کارت در تنظیمات پرداخت پنل مدیریت، به‌صورت خودکار اینجا نمایش داده می‌شود.
          </p>
        )}
      </div>

      {/* فیلد آپلود فایل */}
      <div className="space-y-2">
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,application/pdf"
          onChange={handleSelect}
          className="hidden"
        />

        {file ? (
          <div className="p-2.5 rounded-lg bg-white border border-[#C7DBF6] flex items-center gap-3">
            {previewUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={previewUrl}
                alt="پیش‌نمایش فیش واریزی"
                className="w-12 h-12 rounded-lg object-cover border border-brand-line shrink-0"
              />
            ) : (
              <span className="w-12 h-12 rounded-lg bg-brand-soft text-brand-primary grid place-items-center shrink-0">
                <FileText className="w-5 h-5" />
              </span>
            )}
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-brand-ink truncate">{file.name}</p>
              <span className="text-[10.5px] text-[#7D8BA0] tabular-nums">
                {(file.size / 1024).toFixed(0)} کیلوبایت
              </span>
            </div>
            <button
              type="button"
              onClick={clearFile}
              aria-label="حذف فایل فیش"
              className="w-8 h-8 rounded-lg bg-rose-50 text-rose-600 grid place-items-center hover:bg-rose-100 shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="w-full min-h-[76px] p-3 rounded-xl border border-dashed border-[#8DB3E8] bg-white hover:bg-[#F9FBFF] text-brand-primary flex flex-col items-center justify-center gap-1 transition-colors"
          >
            <Upload className="w-5 h-5" />
            <span className="text-xs font-extrabold">انتخاب تصویر یا PDF فیش واریزی</span>
            <small className="text-[10px] text-[#7D8BA0]">
              فرمت مجاز: JPG، PNG، WebP یا PDF (حداکثر ۱۰ مگابایت)
            </small>
          </button>
        )}

        <label className="block space-y-1 text-[11px] font-bold text-[#5F6F86]">
          <span>شماره پیگیری / ارجاع تراکنش (اختیاری)</span>
          <input
            dir="ltr"
            inputMode="numeric"
            maxLength={100}
            value={trackingNumber}
            onChange={(e) => onTrackingChange(e.target.value)}
            placeholder="مثلاً 1234567890"
            className="w-full h-10 px-3 rounded-[9px] border border-[#DCE8F8] bg-white text-xs text-left outline-none focus:border-brand-primary"
          />
        </label>

        {displayError && (
          <p role="alert" className="text-[11px] font-semibold text-rose-600">
            {displayError}
          </p>
        )}
      </div>
    </div>
  )
}
