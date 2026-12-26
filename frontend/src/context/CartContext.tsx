"use client"

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { ArrowLeft, CheckCircle2, Heart, X } from "lucide-react"
import type { CartItem, Product, ProductVariant, WholesaleQuote } from "@/types/store"
import { useCatalog } from "@/context/CatalogContext"
import { pccRequest } from "@/lib/pcc/client"
import { roundCurrencyAmount } from "@/lib/utils"

const CART_KEY = "noorsadegh_cart"
const FAVORITES_KEY = "noorsadegh_favorites"

interface CartContextValue {
  items: CartItem[]
  favorites: string[]
  totalQuantity: number
  subtotal: number
  savings: number
  pricingReady: boolean
  pricingError: string | null
  addItem: (product: Product, quantity?: number, variant?: ProductVariant) => void
  removeItem: (productId: string, variantId?: string) => void
  updateQuantity: (productId: string, quantity: number, variantId?: string) => void
  getQuantity: (productId: string, variantId?: string) => number
  toggleFavorite: (productId: string) => void
  clearCart: () => void
}

const CartContext = createContext<CartContextValue | undefined>(undefined)

function itemKey(productId: string, variantId?: string) {
  return `${productId}::${variantId || "default"}`
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { status: catalogStatus, products } = useCatalog()
  const [mounted, setMounted] = useState(false)
  const [items, setItems] = useState<CartItem[]>([])
  const [favorites, setFavorites] = useState<string[]>([])
  const [notice, setNotice] = useState<
    | { kind: "cart"; title: string; qty: number }
    | { kind: "fav-add" | "fav-remove"; title: string }
    | null
  >(null)
  const [priced, setPriced] = useState<{ signature: string; quote: WholesaleQuote } | null>(null)
  const [pricingError, setPricingError] = useState<string | null>(null)

  useEffect(() => {
    setMounted(true)
    try {
      const savedCart = localStorage.getItem(CART_KEY)
      if (savedCart) setItems(JSON.parse(savedCart))
      const savedFavs = localStorage.getItem(FAVORITES_KEY)
      if (savedFavs) setFavorites(JSON.parse(savedFavs))
    } catch {
      // Ignore corrupt localStorage entries
    }
  }, [])

  useEffect(() => {
    if (!mounted) return
    localStorage.setItem(CART_KEY, JSON.stringify(items))
  }, [items, mounted])

  useEffect(() => {
    if (!mounted) return
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites))
  }, [favorites, mounted])

  // همگام‌سازی قیمت عمده/عدد صحیح با هسته PCC
  const hasAllVariants = items.length > 0 && items.every((i) => Boolean(i.variant?.id))
  const quoteSignature = useMemo(
    () => JSON.stringify(items.map((i) => [i.variant?.id || i.product.pccId, i.quantity])),
    [items]
  )

  useEffect(() => {
    if (!mounted || catalogStatus !== "ready" || !hasAllVariants) {
      setPricingError(null)
      return
    }
    let active = true
    pccRequest<WholesaleQuote>("/wholesale/quote", {
      method: "POST",
      body: JSON.stringify({
        items: items.map((i) => ({ variantId: i.variant!.id, quantity: i.quantity })),
      }),
    })
      .then((quote) => {
        if (active) {
          setPriced({ signature: quoteSignature, quote })
          setPricingError(null)
        }
      })
      .catch((err) => {
        if (active) setPricingError(err instanceof Error ? err.message : "خطا در محاسبه قیمت")
      })
    return () => {
      active = false
    }
  }, [mounted, catalogStatus, hasAllVariants, quoteSignature, items])

  const addItem = useCallback((product: Product, quantity = 1, variant?: ProductVariant) => {
    const resolvedVariant = variant || product.variants[0]
    const safeQty = Math.max(1, Math.floor(quantity))
    setItems((prev) => {
      const target = itemKey(product.id, resolvedVariant?.id)
      const idx = prev.findIndex((item) => itemKey(item.product.id, item.variant?.id) === target)
      if (idx > -1) {
        const next = [...prev]
        next[idx] = { ...next[idx], quantity: next[idx].quantity + safeQty }
        return next
      }
      return [...prev, { product, variant: resolvedVariant, quantity: safeQty }]
    })
    setNotice({ kind: "cart", title: product.title, qty: safeQty })
  }, [])

  const removeItem = useCallback((productId: string, variantId?: string) => {
    const target = itemKey(productId, variantId)
    setItems((prev) => prev.filter((item) => itemKey(item.product.id, item.variant?.id) !== target))
  }, [])

  const updateQuantity = useCallback(
    (productId: string, quantity: number, variantId?: string) => {
      if (quantity <= 0) {
        removeItem(productId, variantId)
        return
      }
      const target = itemKey(productId, variantId)
      setItems((prev) =>
        prev.map((item) =>
          itemKey(item.product.id, item.variant?.id) === target
            ? { ...item, quantity: Math.floor(quantity) }
            : item
        )
      )
    },
    [removeItem]
  )

  const getQuantity = useCallback(
    (productId: string, variantId?: string) => {
      const found = items.find(
        (item) => item.product.id === productId && (!variantId || item.variant?.id === variantId)
      )
      return found?.quantity ?? 0
    },
    [items]
  )

  const toggleFavorite = useCallback(
    (productId: string) => {
      const prodTitle =
        products.find((p) => p.id === productId || p.pccId === productId || p.slug === productId)
          ?.title || "محصول"
      setFavorites((prev) => {
        const exists = prev.includes(productId)
        setNotice({
          kind: exists ? "fav-remove" : "fav-add",
          title: prodTitle,
        })
        return exists ? prev.filter((id) => id !== productId) : [...prev, productId]
      })
    },
    [products]
  )

  const clearCart = useCallback(() => {
    setItems([])
    if (typeof window !== "undefined") localStorage.removeItem(CART_KEY)
  }, [])

  useEffect(() => {
    if (!notice) return
    const timer = setTimeout(() => setNotice(null), 4000)
    return () => clearTimeout(timer)
  }, [notice])

  const localSubtotal = useMemo(
    () =>
      items.reduce((sum, item) => {
        const unit =
          item.variant?.price ??
          item.product.salePrice ??
          item.product.basePrice
        return sum + roundCurrencyAmount(unit) * item.quantity
      }, 0),
    [items]
  )

  const pricingReady =
    items.length > 0 &&
    (!hasAllVariants ||
      catalogStatus !== "ready" ||
      (priced?.signature === quoteSignature && !pricingError))

  const subtotal =
    priced?.signature === quoteSignature && hasAllVariants
      ? roundCurrencyAmount(priced.quote.subtotal)
      : localSubtotal

  const savings =
    priced?.signature === quoteSignature && hasAllVariants
      ? roundCurrencyAmount(priced.quote.savings)
      : 0

  const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0)

  return (
    <CartContext.Provider
      value={{
        items,
        favorites,
        totalQuantity,
        subtotal,
        savings,
        pricingReady,
        pricingError,
        addItem,
        removeItem,
        updateQuantity,
        getQuantity,
        toggleFavorite,
        clearCart,
      }}
    >
      {children}

      {notice && (
        <div className="fixed top-4 inset-x-0 z-[70] flex justify-center px-3 pointer-events-none">
          <div className="w-full max-w-md bg-brand-deep text-white rounded-2xl p-3 shadow-brand-lg border border-white/10 flex items-center justify-between gap-3 pointer-events-auto">
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                  notice.kind === "fav-add"
                    ? "bg-[#E26773]"
                    : notice.kind === "fav-remove"
                      ? "bg-white/15"
                      : "bg-brand-primary"
                }`}
              >
                {notice.kind === "cart" ? (
                  <CheckCircle2 className="w-5 h-5 text-white" />
                ) : (
                  <Heart
                    className={`w-5 h-5 text-white ${
                      notice.kind === "fav-add" ? "fill-current" : ""
                    }`}
                  />
                )}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-extrabold truncate">
                  {notice.kind === "cart"
                    ? `${notice.qty.toLocaleString("fa-IR")} عدد به سبد خرید اضافه شد`
                    : notice.kind === "fav-add"
                      ? "به لیست علاقه‌مندی‌ها اضافه شد"
                      : "از لیست علاقه‌مندی‌ها حذف شد"}
                </p>
                <p className="text-[11px] text-blue-200 truncate">{notice.title}</p>
              </div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              {notice.kind === "cart" ? (
                <Link
                  href="/cart"
                  onClick={() => setNotice(null)}
                  className="bg-white text-brand-primary hover:bg-brand-soft text-[11px] font-extrabold px-3 py-1.5 rounded-xl flex items-center gap-1 transition-colors"
                >
                  <span>سبد خرید</span>
                  <ArrowLeft className="w-3.5 h-3.5" />
                </Link>
              ) : notice.kind === "fav-add" ? (
                <Link
                  href="/account?tab=favorites"
                  onClick={() => setNotice(null)}
                  className="bg-white text-brand-primary hover:bg-brand-soft text-[11px] font-extrabold px-3 py-1.5 rounded-xl flex items-center gap-1 transition-colors"
                >
                  <span>علاقه‌مندی‌ها</span>
                  <ArrowLeft className="w-3.5 h-3.5" />
                </Link>
              ) : null}
              <button
                type="button"
                onClick={() => setNotice(null)}
                aria-label="بستن"
                className="text-blue-200 hover:text-white p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </CartContext.Provider>
  )
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error("useCart must be used inside CartProvider")
  return ctx
}
