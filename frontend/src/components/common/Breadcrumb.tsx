import React from "react"
import Link from "next/link"
import { ChevronIcon } from "@/components/common/BrandIcons"

export interface BreadcrumbItem {
  label: string
  href?: string
}

export function Breadcrumb({ items }: { items: BreadcrumbItem[] }) {
  return (
    <nav
      aria-label="مسیر صفحه"
      className="mb-4 lg:mb-[18px] flex items-center flex-wrap gap-1.5 text-[10.5px] lg:text-[11px] text-[#8794A6]"
    >
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1
        return (
          <React.Fragment key={`${item.label}-${idx}`}>
            {idx > 0 && <ChevronIcon className="w-3 h-3 text-[#9AA7B8] shrink-0 rotate-90" />}
            {item.href && !isLast ? (
              <Link href={item.href} className="text-brand-primary font-bold hover:underline">
                {item.label}
              </Link>
            ) : (
              <span className={isLast ? "text-[#5D6D84] font-semibold" : ""}>{item.label}</span>
            )}
          </React.Fragment>
        )
      })}
    </nav>
  )
}
