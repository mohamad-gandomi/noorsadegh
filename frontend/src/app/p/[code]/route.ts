import { NextResponse } from "next/server"
import { SITE_URL } from "@/lib/pcc/client"

export const dynamic = "force-dynamic"

const API_URLS = Array.from(
  new Set(
    [
      process.env.PCC_INTERNAL_API_URL,
      "http://127.0.0.1:4000/api/v1",
      process.env.NEXT_PUBLIC_PCC_API_URL,
    ]
      .filter((v): v is string => Boolean(v))
      .map((v) => v.replace(/\/$/, ""))
  )
)

interface RawProduct {
  id: string
  slug: string
  sku?: string
  specifications?: Array<{ label: string; value: string }> | null
}

function getPublicOrigin(req: Request): string {
  const forwardedHost = req.headers.get("x-forwarded-host")?.split(",")[0]?.trim()
  const host = forwardedHost || req.headers.get("host")?.trim()
  const forwardedProto = req.headers.get("x-forwarded-proto")?.split(",")[0]?.trim()
  if (host) {
    const proto = forwardedProto || (host.startsWith("localhost") || host.startsWith("127.") ? "http" : "https")
    return `${proto}://${host}`
  }
  try {
    const urlOrigin = new URL(req.url).origin
    if (urlOrigin && urlOrigin !== "null") return urlOrigin
  } catch {
    // Fallback to configured SITE_URL
  }
  return SITE_URL
}

/**
 * مسیر کوتاه QR محصول (/p/[code]):
 * محصول را پیدا می‌کند و به صفحه محصول با ?autoAdd=1 هدایت می‌کند تا تنوع پیش‌فرض فوراً به سبد اضافه شود.
 */
export async function GET(
  req: Request,
  context: { params: { code: string } }
) {
  const origin = getPublicOrigin(req).replace(/\/$/, "")
  const code = decodeURIComponent(context.params.code || "").trim()
  if (!code) {
    return NextResponse.redirect(`${origin}/products`, 307)
  }

  for (const apiUrl of API_URLS) {
    try {
      const directRes = await fetch(`${apiUrl}/products/${encodeURIComponent(code)}`, {
        cache: "no-store",
        signal: AbortSignal.timeout(4000),
      })
      if (directRes.ok) {
        const directJson = await directRes.json().catch(() => null)
        const directItem: RawProduct | null = directJson?.data?.id
          ? directJson.data
          : directJson?.id
            ? directJson
            : null
        if (directItem) {
          const target = directItem.slug || directItem.id
          return NextResponse.redirect(
            `${origin}/products/${encodeURIComponent(target)}?autoAdd=1`,
            307
          )
        }
      }

      let page = 1
      let totalPages = 1
      while (page <= totalPages && page <= 25) {
        const res = await fetch(`${apiUrl}/products?page=${page}&limit=100`, {
          cache: "no-store",
          signal: AbortSignal.timeout(4000),
        })
        if (!res.ok) break
        const json = await res.json().catch(() => null)
        const list: RawProduct[] = Array.isArray(json?.data)
          ? json.data
          : json?.data?.items || []
        if (list.length === 0) break

        const match = list.find((item) => {
          const frontId = item.specifications?.find((s) => s.label === "frontId")?.value
          return (
            item.id === code ||
            (code.length >= 6 && item.id.startsWith(code)) ||
            item.sku?.toLowerCase() === code.toLowerCase() ||
            item.slug === code ||
            frontId === code
          )
        })

        if (match) {
          const target = match.slug || match.id
          return NextResponse.redirect(
            `${origin}/products/${encodeURIComponent(target)}?autoAdd=1`,
            307
          )
        }
        const metaPages = Number(json?.meta?.totalPages)
        totalPages = Number.isFinite(metaPages) && metaPages > 0 ? metaPages : page
        page += 1
      }
    } catch {
      // Try next API origin
    }
  }

  return NextResponse.redirect(
    `${origin}/products/${encodeURIComponent(code)}?autoAdd=1`,
    307
  )
}
