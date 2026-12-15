import type { ReactNode } from "react"

import { alertClassName } from "@/lib/radar-styles"
import { cn } from "@/lib/utils"

type InlineAlertProps = {
  children: ReactNode
  tone?: "error" | "success"
}

export function InlineAlert({ children, tone = "error" }: InlineAlertProps) {
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        alertClassName,
        tone === "error"
          ? "border-destructive/30 bg-destructive/10 text-destructive"
          : "border-emerald-600/30 bg-emerald-600/10 text-emerald-800 dark:border-emerald-400/30 dark:bg-emerald-400/10 dark:text-emerald-300"
      )}
    >
      {children}
    </div>
  )
}
