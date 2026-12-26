import { pccRequest } from "@/lib/pcc/client"

export type TicketDepartment = "SALES" | "SUPPORT" | "BILLING" | "TECHNICAL"
export type TicketPriority = "LOW" | "MEDIUM" | "HIGH" | "URGENT"

export interface SupportTicketAttachment {
  id?: string
  name: string
  url: string
  mimeType: string
  size?: number
  duration?: number
}

export interface SupportTicketMessage {
  id: string
  message: string
  senderRole: string
  attachments?: SupportTicketAttachment[]
  createdAt: string
}

export interface SupportTicketSummary {
  id: string
  ticketNumber: string
  subject: string
  department: string
  priority: string
  status: string
  createdAt: string
  updatedAt?: string
  messages?: SupportTicketMessage[]
}

const STATUS_LABELS: Record<string, string> = {
  OPEN: "باز",
  PENDING: "در انتظار بررسی",
  IN_PROGRESS: "در حال بررسی",
  WAITING_FOR_CUSTOMER: "پاسخ داده شده",
  WAITING_CUSTOMER: "پاسخ داده شده",
  RESOLVED: "حل‌شده",
  CLOSED: "بسته‌شده",
}

const DEPT_LABELS: Record<string, string> = {
  SALES: "فروش و همکاری",
  SUPPORT: "پشتیبانی سفارش",
  BILLING: "مالی و فاکتور",
  TECHNICAL: "فنی",
}

export function getTicketStatusLabel(status: string): string {
  return STATUS_LABELS[String(status || "").toUpperCase()] || status
}

export function getTicketDepartmentLabel(dept: string): string {
  return DEPT_LABELS[String(dept || "").toUpperCase()] || dept
}

export function formatFileSize(bytes?: number): string {
  if (!bytes || !Number.isFinite(bytes)) return ""
  if (bytes < 1024) return `${bytes.toLocaleString("fa-IR")} بایت`
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024).toLocaleString("fa-IR")} کیلوبایت`
  return `${(bytes / (1024 * 1024)).toFixed(1)} مگابایت`
}

export async function fetchMyTickets(token: string): Promise<SupportTicketSummary[]> {
  const res = await pccRequest<
    SupportTicketSummary[] | { items?: SupportTicketSummary[]; data?: SupportTicketSummary[] }
  >("/support/tickets?page=1&limit=50", {}, token)
  if (Array.isArray(res)) return res
  if (Array.isArray(res?.items)) return res.items
  if (Array.isArray(res?.data)) return res.data
  return []
}

export async function fetchTicketDetail(
  token: string,
  ticketId: string
): Promise<SupportTicketSummary> {
  return pccRequest<SupportTicketSummary>(
    `/support/tickets/${encodeURIComponent(ticketId)}`,
    {},
    token
  )
}

export async function createSupportTicket(
  token: string,
  input: {
    subject: string
    message: string
    department: TicketDepartment
    priority?: TicketPriority
  }
): Promise<SupportTicketSummary> {
  return pccRequest<SupportTicketSummary>(
    "/support/tickets",
    {
      method: "POST",
      body: JSON.stringify({
        subject: input.subject.trim(),
        message: input.message.trim(),
        department: input.department,
        priority: input.priority || "MEDIUM",
      }),
    },
    token
  )
}

export async function replySupportTicket(
  token: string,
  ticketId: string,
  message: string
): Promise<SupportTicketMessage> {
  return pccRequest<SupportTicketMessage>(
    `/support/tickets/${encodeURIComponent(ticketId)}/messages`,
    {
      method: "POST",
      body: JSON.stringify({ message: message.trim() }),
    },
    token
  )
}
