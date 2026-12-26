import type { PccPageMeta } from "@/types/store"

export const PCC_API = (
  process.env.NEXT_PUBLIC_PCC_API_URL || "http://localhost:4000/api/v1"
).replace(/\/$/, "")

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3002"
).replace(/\/$/, "")

export const ENABLE_PREVIEW_DATA =
  process.env.NEXT_PUBLIC_ENABLE_PREVIEW_DATA === "true"

export class PccError extends Error {
  status: number
  constructor(message: string, status = 500) {
    super(message)
    this.name = "PccError"
    this.status = status
  }
}

export async function pccRequestWithMeta<T>(
  path: string,
  init: RequestInit = {},
  token?: string
): Promise<{ data: T; meta?: PccPageMeta }> {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`
  const isFormData = typeof FormData !== "undefined" && init.body instanceof FormData
  const response = await fetch(`${PCC_API}${normalizedPath}`, {
    ...init,
    cache: init.cache ?? "no-store",
    headers: {
      ...(init.body && !isFormData ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init.headers,
    },
  })

  const json = await response.json().catch(() => null)
  if (!response.ok || json?.success === false) {
    const rawDetail =
      json?.message || json?.error?.message || `خطای ارتباط با سرور (کد ${response.status})`
    const message = Array.isArray(rawDetail) ? rawDetail.join("، ") : String(rawDetail)
    throw new PccError(message, response.status)
  }

  return {
    data: (json && "data" in json ? json.data : json) as T,
    meta: json?.meta as PccPageMeta | undefined,
  }
}

export async function pccRequest<T>(
  path: string,
  init: RequestInit = {},
  token?: string
): Promise<T> {
  const { data } = await pccRequestWithMeta<T>(path, init, token)
  return data
}
