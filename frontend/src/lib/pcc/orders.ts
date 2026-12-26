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

export function getOrderStatusLabel(status: string): string {
  return ORDER_STATUS_LABELS[String(status || "").toUpperCase()] || status
}
