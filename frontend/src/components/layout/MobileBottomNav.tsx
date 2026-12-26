"use client"

import React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { FileSpreadsheet, Grid2X2, Home, ShoppingCart, User } from "lucide-react"
import { useCart } from "@/context/CartContext"
import { useAuth } from "@/context/AuthContext"

export function MobileBottomNav() {
  const pathname = usePathname()
  const { totalQuantity } = useCart()
  const { isLoggedIn } = useAuth()

  const items = [
    { href: "/", label: "خانه", icon: Home },
    { href: "/products", label: "فروشگاه", icon: Grid2X2 },
    { href: "/cart", label: "سبد خرید", icon: ShoppingCart, badge: totalQuantity },
    { href: "/quick-order", label: "سفارش سریع", icon: FileSpreadsheet },
    { href: isLoggedIn ? "/account" : "/auth/login", label: "حساب من", icon: User },
  ]

  return (
    <nav className="fixed bottom-0 inset-x-0 z-50 bg-white/95 backdrop-blur-md border-t border-brand-line shadow-[0_-4px_14px_rgba(14,43,89,0.06)]">
      <div className="max-w-app mx-auto px-1.5 py-1.5 flex items-center justify-around">
        {items.map((item) => {
          const isActive =
            item.href === "/" ? pathname === "/" : pathname?.startsWith(item.href.split("?")[0])
          const Icon = item.icon
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center py-1 px-2 rounded-xl transition-colors ${
                isActive ? "text-brand-primary font-extrabold" : "text-brand-muted font-medium"
              }`}
            >
              <span className="relative">
                <Icon className={`w-5 h-5 ${isActive ? "stroke-[2.4]" : "stroke-[1.8]"}`} />
                {item.badge !== undefined && item.badge > 0 && (
                  <span className="absolute -top-1.5 -left-2.5 min-w-[17px] h-[17px] px-1 rounded-full bg-brand-primary text-white text-[9.5px] font-black grid place-items-center leading-none tabular-nums">
                    {item.badge > 99 ? "۹۹+" : item.badge.toLocaleString("fa-IR")}
                  </span>
                )}
              </span>
              <span className="text-[10px] mt-1 leading-none">{item.label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
