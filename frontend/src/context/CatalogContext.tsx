"use client"

import React, { createContext, useCallback, useContext, useEffect, useState } from "react"
import type { CategoryNode, Product } from "@/types/store"
import { ENABLE_PREVIEW_DATA } from "@/lib/pcc/client"
import { fetchCategories, fetchProductsPage } from "@/lib/pcc/catalog"
import { PREVIEW_CATEGORIES, PREVIEW_PRODUCTS } from "@/data/preview-data"

type CatalogStatus = "loading" | "ready" | "preview" | "error"

interface CatalogContextValue {
  products: Product[]
  categories: CategoryNode[]
  status: CatalogStatus
  error: string | null
  refresh: () => Promise<void>
}

const CatalogContext = createContext<CatalogContextValue | undefined>(undefined)

export function CatalogProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<CategoryNode[]>([])
  const [status, setStatus] = useState<CatalogStatus>("loading")
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setStatus("loading")
    setError(null)
    try {
      const [cats, pageRes] = await Promise.all([
        fetchCategories().catch(() => [] as CategoryNode[]),
        fetchProductsPage({ page: 1, limit: 100 }),
      ])
      setCategories(cats)
      setProducts(pageRes.products)
      setStatus("ready")
    } catch (err) {
      if (ENABLE_PREVIEW_DATA) {
        setCategories(PREVIEW_CATEGORIES)
        setProducts(PREVIEW_PRODUCTS)
        setStatus("preview")
      } else {
        setError(err instanceof Error ? err.message : "دریافت اطلاعات فروشگاه ناموفق بود")
        setStatus("error")
      }
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  return (
    <CatalogContext.Provider value={{ products, categories, status, error, refresh: load }}>
      {children}
    </CatalogContext.Provider>
  )
}

export function useCatalog() {
  const ctx = useContext(CatalogContext)
  if (!ctx) throw new Error("useCatalog must be used inside CatalogProvider")
  return ctx
}
