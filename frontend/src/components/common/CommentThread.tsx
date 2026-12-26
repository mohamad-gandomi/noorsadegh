import React from "react"
import type { PublicComment } from "@/lib/pcc/comments"
import { ShieldIcon, UserIcon } from "@/components/common/BrandIcons"

function CommentItem({ comment, depth = 0 }: { comment: PublicComment; depth?: number }) {
  const isAdmin = Boolean(comment.isAdminReply)
  const initial = comment.authorName.trim().slice(0, 1) || (isAdmin ? "م" : "ک")

  return (
    <div className={depth > 0 ? "mt-2.5 pr-4 sm:pr-7 border-r-2 border-[#DCE8F8]" : ""}>
      <article
        className={`p-3.5 rounded-[11px] border flex items-start gap-3 ${
          isAdmin
            ? "border-[#BFD5F5] bg-[#F4F8FF]"
            : "border-[#E8EDF4] bg-[#FCFDFE]"
        }`}
      >
        <span
          className={`w-9 h-9 rounded-full text-sm font-black grid place-items-center shrink-0 ${
            isAdmin
              ? "bg-brand-primary text-white"
              : "bg-[#EAF2FF] text-brand-primary"
          }`}
        >
          {isAdmin ? <ShieldIcon className="w-[18px] h-[18px]" /> : initial}
        </span>

        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <strong className="text-xs font-extrabold text-brand-ink">
              {comment.authorName}
            </strong>
            {isAdmin && (
              <span className="px-2 py-0.5 rounded-full bg-brand-primary text-white text-[9.5px] font-extrabold">
                پاسخ مدیریت
              </span>
            )}
            {!isAdmin && comment.rating && (
              <span className="text-[10.5px] text-amber-600 font-bold">
                {"★".repeat(Math.min(5, Math.max(1, comment.rating)))}
              </span>
            )}
            <time className="text-[10px] text-[#97A2B1]">
              {new Date(comment.createdAt).toLocaleDateString("fa-IR")}
            </time>
          </div>
          <p className="mt-1 text-xs text-[#526780] leading-7 whitespace-pre-wrap">
            {comment.body}
          </p>
        </div>
      </article>

      {Array.isArray(comment.replies) && comment.replies.length > 0 && (
        <div className="space-y-2">
          {comment.replies.map((reply) => (
            <CommentItem key={reply.id} comment={reply} depth={depth + 1} />
          ))}
        </div>
      )}
    </div>
  )
}

export function CommentThread({
  comments,
  emptyText = "هنوز دیدگاهی ثبت نشده است؛ شما اولین نفر باشید.",
}: {
  comments: PublicComment[]
  emptyText?: string
}) {
  if (comments.length === 0) {
    return (
      <div className="min-h-[70px] p-4 rounded-[11px] border border-dashed border-[#D8E2F0] bg-[#FAFBFD] flex items-center justify-center gap-2 text-xs text-[#8290A3]">
        <UserIcon className="w-4 h-4 text-[#91A8C8]" />
        <span>{emptyText}</span>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {comments.map((comment) => (
        <CommentItem key={comment.id} comment={comment} />
      ))}
    </div>
  )
}
