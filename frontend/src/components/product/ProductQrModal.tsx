"use client"

import React, { useEffect, useState } from "react"
import QRCode from "qrcode"
import { Copy, Download, X } from "lucide-react"
import { toast } from "sonner"

interface ProductQrModalProps {
  open: boolean
  onClose: () => void
  productTitle: string
  code: string
  sku: string
}

export function ProductQrModal({
  open,
  onClose,
  productTitle,
  code,
  sku,
}: ProductQrModalProps) {
  const [dataUrl, setDataUrl] = useState<string>("")
  const [qrUrl, setQrUrl] = useState<string>("")

  useEffect(() => {
    if (!open) return
    const origin =
      typeof window !== "undefined" ? window.location.origin : ""
    const url = `${origin}/p/${encodeURIComponent(code)}`
    setQrUrl(url)

    let cancelled = false
    QRCode.toDataURL(url, {
      width: 512,
      margin: 2,
      errorCorrectionLevel: "M",
      color: {
        dark: "#091D3E",
        light: "#FFFFFF",
      },
    })
      .then((result) => {
        if (!cancelled) setDataUrl(result)
      })
      .catch(() => {
        if (!cancelled) {
          setDataUrl("")
          toast.error("تولید تصویر QR انجام نشد")
        }
      })

    return () => {
      cancelled = true
    }
  }, [open, code])

  useEffect(() => {
    if (!open) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [open, onClose])

  if (!open) return null

  const handleCopy = async () => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(qrUrl)
      } else {
        const textarea = document.createElement("textarea")
        textarea.value = qrUrl
        textarea.setAttribute("readonly", "")
        textarea.style.position = "fixed"
        textarea.style.opacity = "0"
        document.body.appendChild(textarea)
        textarea.focus()
        textarea.select()
        const copied = document.execCommand("copy")
        textarea.remove()
        if (!copied) throw new Error("execCommand failed")
      }
      toast.success("لینک کوتاه QR کپی شد")
    } catch {
      toast.error("کپی لینک انجام نشد")
    }
  }

  const handleDownload = () => {
    if (!dataUrl) return
    const link = document.createElement("a")
    link.href = dataUrl
    link.download = `qr-${sku || code}.png`
    document.body.appendChild(link)
    link.click()
    link.remove()
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-[#091D3E]/60 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-qr-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm rounded-2xl border border-brand-line bg-white p-5 shadow-xl space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-0.5">
            <h2
              id="product-qr-modal-title"
              className="text-sm font-black text-brand-ink"
            >
              QR کد افزودن فوری به سبد
            </h2>
            <p className="text-[11px] text-brand-muted line-clamp-2">
              {productTitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن"
            className="w-8 h-8 rounded-lg border border-brand-line text-brand-muted hover:text-brand-ink grid place-items-center shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="rounded-xl border border-[#DCE8F8] bg-[#F8FAFF] p-4 flex flex-col items-center gap-3">
          {dataUrl ? (
            <img
              src={dataUrl}
              alt={`QR کد ${productTitle}`}
              width={224}
              height={224}
              className="w-56 h-56 rounded-lg bg-white p-2 border border-[#E4EAF2]"
            />
          ) : (
            <div className="w-56 h-56 rounded-lg bg-white border border-[#E4EAF2] grid place-items-center text-xs text-brand-muted">
              در حال ساخت QR...
            </div>
          )}
          <div
            dir="ltr"
            className="w-full truncate rounded-lg bg-white border border-[#E4EAF2] px-3 py-1.5 text-[11px] text-brand-ink text-center font-mono"
          >
            {qrUrl}
          </div>
          <p className="text-[10.5px] text-[#526780] text-center leading-6">
            با اسکن این کد، صفحه محصول باز می‌شود و تنوع پیش‌فرض فوراً به سبد خرید اضافه می‌گردد.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="h-10 rounded-xl border border-brand-line bg-white hover:bg-brand-pale text-brand-primary text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
          >
            <Copy className="w-3.5 h-3.5" />
            <span>کپی لینک</span>
          </button>
          <button
            type="button"
            onClick={handleDownload}
            disabled={!dataUrl}
            className="h-10 rounded-xl bg-brand-primary hover:bg-brand-navy disabled:opacity-50 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>دانلود PNG</span>
          </button>
        </div>
      </div>
    </div>
  )
}
