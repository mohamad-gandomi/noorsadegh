import { pccRequest } from "@/lib/pcc/client"

export interface CustomerOrderSummary {
  id: string
  orderNumber: string
  status: string
  paymentStatus?: string
  paymentMethod?: string
  totalAmount: string | number
  createdAt: string
  items?: Array<{
    id: string
    productName?: string
    quantity: number
    unitPrice?: string | number
  }>
}

export async function fetchMyOrders(token: string): Promise<CustomerOrderSummary[]> {
  const data = await pccRequest<CustomerOrderSummary[] | { items?: CustomerOrderSummary[] }>(
    "/orders/my-orders",
    {},
    token
  )
  if (Array.isArray(data)) return data
  return Array.isArray(data?.items) ? data.items : []
}

export async function switchOrderPaymentMethod(
  token: string,
  orderId: string,
  paymentMethod: "BANK_TRANSFER" | "CASH_ON_DELIVERY"
): Promise<unknown> {
  return pccRequest(
    `/orders/${encodeURIComponent(orderId)}/payment-method`,
    {
      method: "PATCH",
      body: JSON.stringify({ paymentMethod }),
    },
    token
  )
}

export async function initiateOrderPayment(
  token: string,
  orderId: string,
  gateway: string
): Promise<{
  success: boolean
  gateway: string
  transactionId?: string
  paymentUrl?: string
  isOffline?: boolean
  errorMessage?: string
}> {
  return pccRequest(
    "/payments/initiate",
    {
      method: "POST",
      body: JSON.stringify({ orderId, gateway }),
    },
    token
  )
}

const ORDER_STATUS_LABELS: Record<string, string> = {
  PENDING: "در انتظار بررسی",
  AWAITING_PAYMENT: "در انتظار پرداخت",
  PROCESSING: "در حال آماده‌سازی",
  CONFIRMED: "تأیید شده",
  SHIPPED: "ارسال شده",
  DELIVERED: "تحویل شده",
  CANCELLED: "لغو شده",
  REFUNDED: "مرجوع شده",
}

const PAYMENT_STATUS_LABELS: Record<string, string> = {
  PAID: "پرداخت‌شده",
  PENDING: "پرداخت‌نشده",
  UNPAID: "پرداخت‌نشده",
  FAILED: "پرداخت ناموفق",
  REFUNDED: "بازگشت وجه",
}

export function getOrderStatusLabel(status: string): string {
  return ORDER_STATUS_LABELS[String(status || "").toUpperCase()] || status
}

export function getPaymentStatusLabel(status?: string): string {
  if (!status) return "در انتظار پرداخت"
  return PAYMENT_STATUS_LABELS[String(status).toUpperCase()] || status
}
