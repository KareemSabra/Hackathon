import type { ReactNode } from "react"

import { cn } from "@/lib/utils"

type PageBannerProps = {
  title: string
  description?: ReactNode
  /** Rendered on the end side of the banner (tabs, primary actions). */
  actions?: ReactNode
  /** Rendered before the title, e.g. the user's initials on the home page. */
  leading?: ReactNode
  className?: string
}

/** Blue Denamo Radar page header shared by the home page and every module. */
export function PageBanner({
  title,
  description,
  actions,
  leading,
  className,
}: PageBannerProps) {
  return (
    <header
      className={cn(
        "relative flex flex-wrap items-center gap-x-6 gap-y-5 overflow-hidden rounded-[22px] bg-(--radar-blue) px-6 py-6 text-white shadow-(--radar-shadow) sm:px-8",
        className
      )}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -end-20 -top-32 size-72 rounded-full border border-white/10 bg-white/[.03]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -end-4 -top-20 size-48 rounded-full border border-white/10"
      />

      {leading ? <div className="relative shrink-0">{leading}</div> : null}

      <div className="relative flex min-w-0 flex-1 basis-60 flex-col gap-1.5">
        <h1 className="truncate text-[clamp(24px,3vw,32px)] leading-[1.1] font-extrabold ltr:italic">
          {title}
        </h1>
        {description ? (
          <div className="flex flex-wrap items-center gap-x-2 text-[15px] text-white/80">
            {description}
          </div>
        ) : null}
      </div>

      {actions ? <div className="relative flex flex-wrap gap-2.5">{actions}</div> : null}
    </header>
  )
}
