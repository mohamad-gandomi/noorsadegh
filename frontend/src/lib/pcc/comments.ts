import { pccRequest } from "@/lib/pcc/client"

export interface PublicComment {
  id: string
  parentId?: string | null
  authorName: string
  body: string
  rating?: number | null
  isAdminReply?: boolean
  createdAt: string
  replies?: PublicComment[]
}

export interface CommentsResponse {
  items: PublicComment[]
  total: number
  page: number
  totalPages: number
  averageRating: number
  count: number
}

export async function fetchEntityComments(
  entityType: "blog" | "product",
  entityId: string,
  page = 1,
  limit = 20
): Promise<CommentsResponse> {
  const qs = new URLSearchParams({
    entityType,
    entityId,
    page: String(page),
    limit: String(limit),
  })
  return pccRequest<CommentsResponse>(`/comments?${qs.toString()}`)
}

export async function submitEntityComment(input: {
  entityType: "blog" | "product"
  entityId: string
  authorName: string
  body: string
  rating?: number
  parentId?: string
}): Promise<{ id: string; status: string; createdAt: string }> {
  return pccRequest<{ id: string; status: string; createdAt: string }>("/comments", {
    method: "POST",
    body: JSON.stringify({
      entityType: input.entityType,
      entityId: input.entityId,
      authorName: input.authorName.trim(),
      body: input.body.trim(),
      ...(input.rating ? { rating: input.rating } : {}),
      ...(input.parentId ? { parentId: input.parentId } : {}),
    }),
  })
}
