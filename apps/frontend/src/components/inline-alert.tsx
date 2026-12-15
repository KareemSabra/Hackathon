import type { ReactNode } from "react"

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
        "rounded-lg border px-3 py-2 text-sm",
        tone === "error"
          ? "border-destructive/30 bg-destructive/10 text-destructive"
          : "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
      )}
    >
      {children}
    </div>
  )
}
