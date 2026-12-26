import { PCC_API, pccRequest } from "@/lib/pcc/client"

export interface PccBannerItem {
  id: string
  imageUrl: string
  mobileImageUrl?: string | null
  altText: string
  linkUrl?: string | null
  contentType?: "IMAGE" | "COMPOSITE"
  eyebrow?: string | null
  displayTitle?: string | null
  subtitle?: string | null
  buttonText?: string | null
  buttonUrl?: string | null
  backgroundColor?: string | null
  textColor?: string | null
}

export interface PccBannerPlacement {
  key: string
  version: number
  displayMode: "single" | "slider"
  autoplay: boolean
  showDots: boolean
  intervalMs: number | null
  items: PccBannerItem[]
}

/**
 * تبدیل آدرس نسبی مدیای PCC (`/uploads/...`) به آدرس کامل قابل نمایش در مرورگر
 */
export function resolveMediaUrl(url?: string | null, fallback = "/images/product-storage.jpg"): string {
  const trimmed = (url || "").trim()
  if (!trimmed) return fallback
  if (trimmed.startsWith("/uploads/")) {
    try {
      const origin = new URL(PCC_API).origin
      return `${origin}${trimmed}`
    } catch {
      return trimmed
    }
  }
  return trimmed
}

export async function fetchBannerPlacement(key: string): Promise<PccBannerPlacement | null> {
  try {
    return await pccRequest<PccBannerPlacement>(`/banners/${encodeURIComponent(key)}`)
  } catch {
    return null
  }
}
