import { pccRequest } from "@/lib/pcc/client"
import { latinDigits } from "@/lib/utils"

export const RECEIPT_ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
]
export const RECEIPT_MAX_BYTES = 10 * 1024 * 1024

export interface UploadedReceipt {
  id: string
  orderId: string
  originalName: string
  mimeType: string
  size: number
  status: string
  trackingNumber?: string | null
  submittedAt: string
}

export function validateReceiptFile(file: File): string | null {
  if (!RECEIPT_ALLOWED_TYPES.includes(file.type)) {
    return "فرمت فایل مجاز نیست. لطفاً تصویر (JPG، PNG، WebP) یا PDF انتخاب کنید."
  }
  if (file.size > RECEIPT_MAX_BYTES) {
    return "حجم فایل فیش نباید بیشتر از ۱۰ مگابایت باشد."
  }
  return null
}

export function isBankTransferMethod(method?: string | null): boolean {
  return method === "BANK_TRANSFER" || method === "CARD_TO_CARD"
}

export async function uploadPaymentReceipt(input: {
  orderId: string
  file: File
  trackingNumber?: string
  token?: string | null
  guestPaymentToken?: string | null
}): Promise<UploadedReceipt> {
  const err = validateReceiptFile(input.file)
  if (err) throw new Error(err)

  const form = new FormData()
  form.append("orderId", input.orderId)
  form.append("file", input.file)
  const cleanTracking = latinDigits((input.trackingNumber || "").trim())
  if (cleanTracking) {
    form.append("trackingNumber", cleanTracking)
  }

  return pccRequest<UploadedReceipt>(
    "/payments/receipts",
    {
      method: "POST",
      body: form,
      headers: input.guestPaymentToken && !input.token
        ? { "x-guest-payment-token": input.guestPaymentToken }
        : undefined,
    },
    input.token || undefined
  )
}

export async function fetchOrderReceipts(input: {
  orderId: string
  token?: string | null
  guestPaymentToken?: string | null
}): Promise<{
  orderId: string
  paymentMethod: string
  paymentStatus: string
  receipts: UploadedReceipt[]
}> {
  return pccRequest(
    `/payments/receipts/order/${encodeURIComponent(input.orderId)}`,
    {
      headers: input.guestPaymentToken && !input.token
        ? { "x-guest-payment-token": input.guestPaymentToken }
        : undefined,
    },
    input.token || undefined
  )
}
