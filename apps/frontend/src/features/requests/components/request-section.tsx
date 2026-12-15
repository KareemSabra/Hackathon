import type { ReactNode } from "react"

import { cn } from "@/lib/utils"

import { sectionTitleClassName, surfaceClassName } from "./radar-styles"

/** A titled white card used by the details page and the request form. */
export function RequestSection({
  title,
  children,
  className,
}: {
  title: string
  children: ReactNode
  className?: string
}) {
  return (
    <section
      className={cn(
        "flex flex-col gap-5 p-5 text-card-foreground sm:p-6",
        surfaceClassName,
        className
      )}
    >
      <h2 className={sectionTitleClassName}>{title}</h2>
      {children}
    </section>
  )
}
