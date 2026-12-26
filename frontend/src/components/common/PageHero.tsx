import React from "react"

interface PageHeroProps {
  eyebrow: string
  title: string
  description: string
  stat?: { value: string; label: string }
  action?: React.ReactNode
}

export function PageHero({ eyebrow, title, description, stat, action }: PageHeroProps) {
  return (
    <section className="relative isolate mb-6 p-5 sm:p-7 lg:px-11 lg:py-8 overflow-hidden flex flex-col sm:flex-row sm:items-center justify-between gap-5 border border-[#DFE9F8] rounded-[19px] bg-gradient-to-l from-[#F4F8FF] via-[#E7F0FF] to-[#DCEAFF]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -z-10 left-[8%] -top-[90px] w-[245px] h-[245px] rounded-full border border-brand-primary/10 shadow-[0_0_0_24px_rgba(0,71,171,0.03),0_0_0_50px_rgba(0,71,171,0.025)]"
      />
      <div className="max-w-[650px] space-y-1">
        <span className="inline-block text-[11px] font-extrabold text-brand-primary">{eyebrow}</span>
        <h1 className="text-[24px] sm:text-[28px] lg:text-[36px] font-black text-brand-ink leading-[1.35]">
          {title}
        </h1>
        <p className="text-[12px] lg:text-[13px] text-[#6F7F96] leading-7">{description}</p>
      </div>

      {stat ? (
        <div className="min-w-[150px] px-5 py-3.5 rounded-[15px] border border-white/80 bg-white/70 shadow-[0_12px_28px_rgba(20,55,102,0.06)] flex sm:flex-col items-center justify-center gap-2 sm:gap-0.5 shrink-0">
          <strong className="text-[24px] font-black text-brand-primary leading-tight tabular-nums">
            {stat.value}
          </strong>
          <small className="text-[10px] text-[#7D8BA0] font-semibold">{stat.label}</small>
        </div>
      ) : action ? (
        <div className="shrink-0">{action}</div>
      ) : null}
    </section>
  )
}
