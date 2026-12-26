import type {
  CategoryNode,
  Product,
  ProductVariant,
  UserAddress,
  UserProfile,
} from "@/types/store"
import { roundCurrencyAmount } from "@/lib/utils"

export interface PccCategoryRaw {
  id: string
  name: string
  slug: string
  description?: string | null
  image?: string | null
  parentId?: string | null
  displayOrder?: number
}

export interface PccVariantRaw {
  id: string
  sku: string
  price?: string | number | null
  compareAtPrice?: string | number | null
  stockQuantity?: number
  isActive?: boolean
  image?: string | null
  attributeValues?: Array<{
    attributeValue?: {
      name?: string
      value?: string
      attribute?: { name?: string }
    }
  }>
  attributes?:
    | Array<{ value?: { name?: string; value?: string } }>
    | Record<string, string>
}

export interface PccProductRaw {
  id: string
  name: string
  slug: string
  sku: string
  productType?: string
  description?: string | null
  shortDescription?: string | null
  basePrice: string | number
  salePrice?: string | number | null
  stockQuantity?: number
  manageStock?: boolean
  specifications?: Array<{ label: string; value: string }> | null
  variants?: PccVariantRaw[]
  category?: { id: string; name: string; slug: string } | null
  images?: Array<{ url: string; isPrimary?: boolean }>
}

export interface PccAddressRaw {
  id: string
  title?: string | null
  street: string
  city?: string | null
  province?: string | null
  postalCode?: string | null
  recipientName?: string | null
  phone?: string | null
  isDefaultShipping?: boolean
  isDefault?: boolean
}

export interface PccUserRaw {
  id?: string
  phone?: string | null
  email?: string | null
  firstName?: string | null
  lastName?: string | null
  nationalId?: string | null
  birthDate?: string | null
  addresses?: PccAddressRaw[]
}

export function buildCategoryTree(rawList: PccCategoryRaw[]): CategoryNode[] {
  const roots = rawList
    .filter((item) => !item.parentId)
    .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0))

  return roots.map((root) => ({
    id: root.id,
    name: root.name,
    slug: root.slug,
    description: root.description || undefined,
    image: root.image || undefined,
    displayOrder: root.displayOrder ?? 0,
    children: rawList
      .filter((item) => item.parentId === root.id)
      .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0))
      .map((child) => ({ id: child.id, name: child.name, slug: child.slug })),
  }))
}

/**
 * استخراج نام خوانای فارسی برای تنوع محصول (جلوگیری از نمایش اسلاگ خام)
 */
function resolveVariantLabel(variant: PccVariantRaw): string {
  if (Array.isArray(variant.attributeValues) && variant.attributeValues.length > 0) {
    const label = variant.attributeValues
      .map((entry) => entry?.attributeValue?.name || entry?.attributeValue?.value)
      .filter(Boolean)
      .join(" / ")
    if (label) return label
  }
  if (Array.isArray(variant.attributes) && variant.attributes.length > 0) {
    const label = variant.attributes
      .map((entry) => entry?.value?.name || entry?.value?.value)
      .filter(Boolean)
      .join(" / ")
    if (label) return label
  }
  if (variant.attributes && !Array.isArray(variant.attributes)) {
    const label = Object.values(variant.attributes).filter(Boolean).join(" / ")
    if (label) return label
  }
  return variant.sku
}

export function mapPccProduct(raw: PccProductRaw): Product {
  const specsList = Array.isArray(raw.specifications) ? raw.specifications : []
  const specMap = new Map(specsList.map((s) => [s.label, s.value]))

  const activeVariants: ProductVariant[] = (Array.isArray(raw.variants) ? raw.variants : [])
    .filter((v) => v.isActive !== false)
    .map((v) => ({
      id: v.id,
      sku: v.sku,
      name: resolveVariantLabel(v),
      price: roundCurrencyAmount(Number(v.price) || Number(raw.basePrice) || 0),
      compareAtPrice: v.compareAtPrice ? roundCurrencyAmount(Number(v.compareAtPrice)) : undefined,
      stockQuantity: Number(v.stockQuantity ?? 0),
      image: v.image || undefined,
    }))

  const variantPrices = activeVariants.map((v) => v.price).filter((n) => n > 0)
  const basePrice = roundCurrencyAmount(
    Number(raw.basePrice) || (variantPrices.length > 0 ? Math.min(...variantPrices) : 0)
  )
  const rawSale = raw.salePrice ? roundCurrencyAmount(Number(raw.salePrice)) : undefined
  const salePrice = rawSale && rawSale > 0 && rawSale < basePrice ? rawSale : undefined
  const discountPercent =
    salePrice && basePrice > 0 ? Math.round(((basePrice - salePrice) / basePrice) * 100) : undefined

  const gallery = Array.from(
    new Set(
      [
        ...(Array.isArray(raw.images) ? raw.images.map((i) => i.url) : []),
        ...activeVariants.map((v) => v.image),
      ].filter((url): url is string => Boolean(url))
    )
  )

  const totalStock =
    raw.productType === "VARIABLE"
      ? activeVariants.reduce((sum, v) => sum + v.stockQuantity, 0)
      : Number(raw.stockQuantity ?? 0)

  const inStock = raw.manageStock === false ? true : totalStock > 0

  return {
    id: specMap.get("frontId") || raw.slug || raw.id,
    pccId: raw.id,
    slug: raw.slug,
    sku: raw.sku,
    productType: raw.productType,
    title: raw.name,
    subtitle: raw.shortDescription || "",
    description: raw.description || "",
    categorySlug: raw.category?.slug || "general",
    categoryLabel: raw.category?.name || "لوازم آشپزخانه",
    packLabel: specMap.get("pack") || specMap.get("بسته‌بندی"),
    basePrice,
    salePrice,
    discountPercent,
    inStock,
    stockQuantity: totalStock,
    image: gallery[0] || "/images/product-storage.jpg",
    gallery: gallery.length > 0 ? gallery : ["/images/product-storage.jpg"],
    specs: specsList.filter((s) => !["frontId", "pack"].includes(s.label)),
    variants: activeVariants,
    badge: discountPercent ? `${discountPercent}٪ تخفیف` : undefined,
  }
}

export function mapPccAddress(raw: PccAddressRaw): UserAddress {
  return {
    id: raw.id,
    title: raw.title || "نشانی تحویل",
    street: raw.street,
    city: raw.city || "",
    province: raw.province || "",
    postalCode: raw.postalCode || "",
    recipientName: raw.recipientName || "",
    recipientPhone: raw.phone || "",
    isDefault: Boolean(raw.isDefaultShipping ?? raw.isDefault),
  }
}

export function mapPccUser(raw: PccUserRaw, fallbackPhone = ""): UserProfile {
  return {
    id: raw.id,
    phone: raw.phone || fallbackPhone,
    firstName: raw.firstName || "",
    lastName: raw.lastName || "",
    nationalId: raw.nationalId || undefined,
    birthDate: raw.birthDate || undefined,
    email: raw.email || undefined,
  }
}
