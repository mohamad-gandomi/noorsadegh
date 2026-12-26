"use client"

import { useEffect } from "react"

/**
 * اسکرول خودکار فیلد فعال به محدوده دید هنگام باز شدن کیبورد مجازی در iOS/Android
 * (برگرفته از الگوی تست‌شده پروژه آروان آفرود)
 */
export function MobileKeyboardHandler() {
  useEffect(() => {
    const vv = window.visualViewport
    if (!vv) return

    const ensureFocusedVisible = () => {
      const active = document.activeElement as HTMLElement | null
      if (!active) return
      const tag = active.tagName
      if (tag !== "INPUT" && tag !== "TEXTAREA" && tag !== "SELECT") return
      const rect = active.getBoundingClientRect()
      const safeBottom = vv.height - 24
      if (rect.bottom > safeBottom) {
        active.scrollIntoView({ block: "center", behavior: "smooth" })
      }
    }

    vv.addEventListener("resize", ensureFocusedVisible)
    return () => vv.removeEventListener("resize", ensureFocusedVisible)
  }, [])

  return null
}
