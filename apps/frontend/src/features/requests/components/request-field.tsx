import type { ReactNode } from "react"

import { cn } from "@/lib/utils"

/** A label / value pair; empty values render the placeholder. */
export function RequestField({
  label,
  children,
  empty,
  className,
  multiline,
}: {
  label: string
  children: ReactNode | null | undefined
  empty: string
  className?: string
  multiline?: boolean
}) {
  const hasValue = children !== null && children !== undefined && children !== ""

  return (
    <div className={cn("flex min-w-0 flex-col gap-1", className)}>
      <dt className="text-xs font-bold text-muted-foreground">{label}</dt>
      <dd
        className={cn(
          "text-sm leading-relaxed font-medium break-words",
          multiline && "whitespace-pre-wrap",
          !hasValue && "font-normal text-muted-foreground"
        )}
      >
        {hasValue ? children : empty}
      </dd>
    </div>
  )
}
