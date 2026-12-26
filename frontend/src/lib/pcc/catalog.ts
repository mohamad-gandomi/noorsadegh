import type { CategoryNode, PccPageMeta, Product } from "@/types/store"
import { pccRequest, pccRequestWithMeta } from "@/lib/pcc/client"
import {
  buildCategoryTree,
  mapPccProduct,
  type PccCategoryRaw,
  type PccProductRaw,
} from "@/lib/pcc/mappers"

export interface ProductQueryParams {
  page?: number
  limit?: number
  categorySlug?: string
  search?: string
  sortBy?: "newest" | "price_asc" | "price_desc" | "popular"
  minPrice?: number
  maxPrice?: number
  signal?: AbortSignal
}

export async function fetchCategories(): Promise<CategoryNode[]> {
  const raw = await pccRequest<PccCategoryRaw[]>("/categories")
  return buildCategoryTree(Array.isArray(raw) ? raw : [])
}

export async function fetchProductsPage(
  params: ProductQueryParams = {}
): Promise<{ products: Product[]; meta: PccPageMeta }> {
  const qs = new URLSearchParams()
  qs.set("page", String(params.page ?? 1))
  qs.set("limit", String(Math.min(100, params.limit ?? 12)))
  if (params.categorySlug && params.categorySlug !== "all") {
    qs.set("categorySlug", params.categorySlug)
  }
  if (params.search?.trim()) qs.set("search", params.search.trim())
  if (params.sortBy === "price_asc" || params.sortBy === "price_desc") {
    qs.set("sortBy", params.sortBy)
  } else {
    qs.set("sortBy", "newest")
  }
  if (params.minPrice !== undefined && Number.isFinite(params.minPrice)) {
    qs.set("minPrice", String(Math.max(0, params.minPrice)))
  }
  if (params.maxPrice !== undefined && Number.isFinite(params.maxPrice)) {
    qs.set("maxPrice", String(Math.max(0, params.maxPrice)))
  }

  const res = await pccRequestWithMeta<PccProductRaw[] | { items?: PccProductRaw[] }>(
    `/products?${qs.toString()}`,
    params.signal ? { signal: params.signal } : undefined
  )
  const list = Array.isArray(res.data) ? res.data : res.data?.items || []
  const mapped = list.map(mapPccProduct)
  const page = res.meta?.page ?? params.page ?? 1
  const limit = res.meta?.limit ?? params.limit ?? 12
  const total = res.meta?.total ?? mapped.length

  return {
    products: mapped,
    meta: {
      total,
      page,
      limit,
      totalPages: res.meta?.totalPages ?? Math.max(1, Math.ceil(total / limit)),
    },
  }
}

/**
 * پیدا کردن محصول بر اساس شناسه، پیشوند کوتاه QR، SKU، اسلاگ یا frontId
 */
export async function fetchProductByIdentifier(identifier: string): Promise<Product | null> {
  const code = decodeURIComponent(identifier || "").trim()
  if (!code) return null

  try {
    const direct = await pccRequest<PccProductRaw>(`/products/${encodeURIComponent(code)}`)
    if (direct?.id) return mapPccProduct(direct)
  } catch {
    // Fallback to catalog scan for short QR codes or SKU
  }

  let page = 1
  let totalPages = 1
  while (page <= totalPages && page <= 25) {
    const { products, meta } = await fetchProductsPage({ page, limit: 100 })
    const match = products.find(
      (item) =>
        item.pccId === code ||
        (code.length >= 6 && item.pccId?.startsWith(code)) ||
        item.sku.toLowerCase() === code.toLowerCase() ||
        item.slug === code ||
        item.id === code
    )
    if (match) return match
    totalPages = meta.totalPages
    page += 1
  }
  return null
}
