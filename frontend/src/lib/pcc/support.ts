import { pccRequest } from "@/lib/pcc/client"
import { normalizePhone } from "@/lib/utils"

export interface SubmitPartnerInquiryInput {
  name: string
  phone: string
  topic: string
  message: string
  token?: string | null
}

export interface SubmitPartnerInquiryResult {
  id: string
  ticketNumber?: string
  mode: "ticket" | "inquiry"
}

/**
 * ثبت درخواست همکاری / تماس در سامانه تیکتینگ PCC
 * - اگر کاربر وارد شده باشد: تیکت کامل با موضوع و متن پیام ثبت می‌شود.
 * - اگر کاربر مهمان باشد: تیکت استعلام عمومی (`POST /support/tickets/inquiry`) ثبت می‌شود.
 */
export async function submitPartnerInquiry(
  input: SubmitPartnerInquiryInput
): Promise<SubmitPartnerInquiryResult> {
  const cleanName = input.name.trim()
  const cleanPhone = normalizePhone(input.phone)
  const cleanTopic = input.topic.trim() || "درخواست همکاری و خرید عمده"
  const cleanMessage = input.message.trim()

  if (input.token) {
    const ticket = await pccRequest<{ id: string; ticketNumber?: string }>(
      "/support/tickets",
      {
        method: "POST",
        body: JSON.stringify({
          subject: cleanTopic,
          message: [
            `نام و نام خانوادگی: ${cleanName}`,
            `شماره تماس: ${cleanPhone}`,
            `موضوع: ${cleanTopic}`,
            "",
            cleanMessage,
          ].join("\n"),
          department: "SALES",
          priority: "MEDIUM",
        }),
      },
      input.token
    )
    return { id: ticket.id, ticketNumber: ticket.ticketNumber, mode: "ticket" }
  }

  const res = await pccRequest<{ success: boolean; id: string; ticketNumber?: string }>(
    "/support/tickets/inquiry",
    {
      method: "POST",
      body: JSON.stringify({
        customerName: cleanName,
        customerPhone: cleanPhone,
        subject: cleanTopic,
        message: cleanMessage,
      }),
    }
  )
  return { id: res.id, ticketNumber: res.ticketNumber, mode: "inquiry" }
}
