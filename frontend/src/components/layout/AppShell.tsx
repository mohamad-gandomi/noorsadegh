"use client"

import React from "react"
import { usePathname } from "next/navigation"
import { useCatalog } from "@/context/CatalogContext"
import { DesktopHeader } from "@/components/layout/DesktopHeader"
import { DesktopFooter } from "@/components/layout/DesktopFooter"
import { MobileHeader } from "@/components/layout/MobileHeader"
import { MobileBottomNav } from "@/components/layout/MobileBottomNav"

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const { status } = useCatalog()
  const isAuthPage = pathname?.startsWith("/auth")
  const hideMobileChrome =
    isAuthPage || pathname === "/cart" || pathname?.startsWith("/checkout")

  return (
    <div className="min-h-dvh flex flex-col bg-white">
      {status === "preview" && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 text-[11px] font-semibold py-1.5 px-3 text-center">
          حالت پیش‌نمایش محلی فعال است (اتصال به سرور PCC برقرار نشد؛ در پروداکشن گزینه پیش‌نمایش را خاموش کنید).
        </div>
      )}

      {/* هدر دسکتاپ */}
      <div className="hidden lg:block">
        <DesktopHeader />
      </div>

      {/* هدر اپ‌محور موبایل (الگوی مینی‌باتل با رنگ‌های نورصادق) */}
      {!hideMobileChrome && (
        <div className="lg:hidden">
          <MobileHeader />
        </div>
      )}

      <main className={`flex-1 ${!hideMobileChrome ? "pb-24 lg:pb-0" : ""}`}>
        {children}
      </main>

      {/* فوتر دسکتاپ */}
      <div className="hidden lg:block">
        <DesktopFooter />
      </div>

      {/* ناوبری پایین موبایل */}
      {!hideMobileChrome && (
        <div className="lg:hidden">
          <MobileBottomNav />
        </div>
      )}
    </div>
  )
}
