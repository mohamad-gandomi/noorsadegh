"use client"

import React, { useState } from "react"
import { Download, FileSpreadsheet, Upload } from "lucide-react"
import { toast } from "sonner"
import { useCatalog } from "@/context/CatalogContext"
import { useCart } from "@/context/CartContext"
import { latinDigits } from "@/lib/utils"

interface ParsedRow {
  sku: string
  name: string
  qty: number
  matchedTitle?: string
  matched: boolean
}

export default function QuickOrderPage() {
  const { products } = useCatalog()
  const { addItem } = useCart()
  const [rows, setRows] = useState<ParsedRow[]>([])

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const text = await file.text()
    const lines = text
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)

    const parsed: ParsedRow[] = lines.slice(1).map((line) => {
      const [sku = "", name = "", qtyRaw = "1"] = line.split(",").map((c) => c.trim())
      const qty = Math.max(1, parseInt(latinDigits(qtyRaw), 10) || 1)
      const match = products.find((p) => p.sku.toLowerCase() === sku.toLowerCase())
      return { sku, name, qty, matchedTitle: match?.title, matched: Boolean(match) }
    })
    setRows(parsed)
    toast.success(`${parsed.length.toLocaleString("fa-IR")} ردیف خوانده شد`)
  }

  const handleAddMatched = () => {
    let addedCount = 0
    for (const row of rows) {
      const match = products.find((p) => p.sku.toLowerCase() === row.sku.toLowerCase())
      if (match) {
        addItem(match, row.qty, match.variants[0])
        addedCount += 1
      }
    }
    if (addedCount > 0) {
      toast.success(`${addedCount.toLocaleString("fa-IR")} محصول به سبد خرید افزوده شد`)
    } else {
      toast.error("هیچ کد محصولی با کاتالوگ مطابقت نداشت")
    }
  }

  return (
    <div className="max-w-site mx-auto px-3.5 lg:px-6 pt-5 pb-24 space-y-5">
      <div>
        <span className="text-[11px] font-extrabold text-brand-primary block">ویژه همکاران</span>
        <h1 className="text-[20px] lg:text-[26px] font-black text-brand-ink">سفارش سریع با فایل CSV</h1>
        <p className="text-xs text-brand-muted mt-1">
          لیست سفارش خود را با ستون‌های «کد محصول، نام محصول، تعداد» بارگذاری کنید تا یکجا به سبد اضافه شود.
        </p>
      </div>

      <div className="p-6 rounded-[20px] border-2 border-dashed border-brand-primary/30 bg-brand-pale text-center space-y-3">
        <FileSpreadsheet className="w-10 h-10 text-brand-primary mx-auto" />
        <div className="flex flex-wrap items-center justify-center gap-3">
          <label className="h-10 px-5 rounded-xl bg-brand-primary text-white text-xs font-extrabold inline-flex items-center gap-2 cursor-pointer">
            <Upload className="w-4 h-4" />
            <span>انتخاب فایل CSV</span>
            <input type="file" accept=".csv,text/csv" onChange={handleFile} className="hidden" />
          </label>
          <a
            href="/samples/sample-order.csv"
            download
            className="h-10 px-4 rounded-xl border border-brand-line bg-white text-brand-primary text-xs font-bold inline-flex items-center gap-1.5"
          >
            <Download className="w-4 h-4" />
            <span>دانلود فایل نمونه</span>
          </a>
        </div>
      </div>

      {rows.length > 0 && (
        <div className="space-y-3">
          <div className="rounded-card border border-brand-line overflow-hidden bg-white">
            {rows.map((r, i) => (
              <div
                key={`${r.sku}-${i}`}
                className="p-3 border-b last:border-b-0 border-brand-line flex items-center justify-between text-xs gap-2"
              >
                <div className="min-w-0">
                  <strong className="text-brand-ink font-mono">{r.sku}</strong>{" "}
                  <span className="text-brand-muted">{r.matchedTitle || r.name}</span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="font-bold tabular-nums">{r.qty.toLocaleString("fa-IR")} عدد</span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      r.matched ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-600"
                    }`}
                  >
                    {r.matched ? "یافت شد" : "ناموجود در کاتالوگ"}
                  </span>
                </div>
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={handleAddMatched}
            className="h-11 px-6 rounded-xl bg-brand-primary text-white text-xs font-extrabold"
          >
            افزودن ردیف‌های معتبر به سبد خرید
          </button>
        </div>
      )}
    </div>
  )
}
