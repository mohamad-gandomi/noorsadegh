export interface ProductVariant {
  id: string
  sku: string
  name: string
  price: number
  compareAtPrice?: number
  stockQuantity: number
  image?: string
}

export interface Product {
  id: string
  pccId?: string
  slug: string
  sku: string
  productType?: "SIMPLE" | "VARIABLE" | string
  title: string
  subtitle: string
  description: string
  categorySlug: string
  categoryLabel: string
  subcategorySlug?: string
  packLabel?: string
  basePrice: number
  salePrice?: number
  discountPercent?: number
  inStock: boolean
  stockQuantity: number
  image: string
  gallery: string[]
  specs: Array<{ label: string; value: string }>
  variants: ProductVariant[]
  badge?: string
  isFeatured?: boolean
}

export interface CategoryNode {
  id: string
  name: string
  slug: string
  description?: string
  image?: string
  displayOrder: number
  children: Array<{ id: string; name: string; slug: string }>
}

export interface CartItem {
  product: Product
  variant?: ProductVariant
  quantity: number
}

export interface WholesaleQuoteLine {
  productId: string
  variantId?: string
  quantity: number
  unitPrice: number
  originalUnitPrice: number
  totalPrice: number
  savings: number
  percent: number
  tierMin: number | null
}

export interface WholesaleQuote {
  lines: WholesaleQuoteLine[]
  subtotal: number
  savings: number
  countingMode: "PRODUCT" | "VARIANT"
  enabled: boolean
}

export interface UserAddress {
  id: string
  title: string
  street: string
  city: string
  province: string
  postalCode: string
  recipientName: string
  recipientPhone: string
  isDefault: boolean
}

export interface UserProfile {
  id?: string
  phone: string
  firstName: string
  lastName: string
  nationalId?: string
  birthDate?: string
  email?: string
}

export interface ShippingMethod {
  id: string
  name: string
  description?: string
  price?: number
  type?: string
  isDefault?: boolean
}

export interface PaymentGateway {
  id: string
  name: string
  description?: string
  type?: string
  cardNumber?: string
  cardholder?: string
  iban?: string
}

export interface PccPageMeta {
  total: number
  page: number
  limit: number
  totalPages: number
}

export interface BlogArticle {
  slug: string
  category: string
  readTime: string
  title: string
  excerpt: string
  image: string
  content: string[]
}
