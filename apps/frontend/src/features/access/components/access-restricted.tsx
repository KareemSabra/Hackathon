"use client"

import { useTranslations } from "next-intl"
import { Lock } from "lucide-react"

import { surfaceClassName } from "@/lib/radar-styles"
import { cn } from "@/lib/utils"

/** Shown instead of a page the user's access level does not include. */
export function AccessRestricted() {
  const t = useTranslations("access.noAccess")

  return (
    <div className={cn("flex flex-col items-center gap-3 p-10 text-center", surfaceClassName)}>
      <Lock className="size-8 text-muted-foreground" aria-hidden />
      <p className="font-semibold">{t("title")}</p>
      <p className="text-sm text-muted-foreground">{t("description")}</p>
    </div>
  )
}
