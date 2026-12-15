"use client"

import { useTranslations } from "next-intl"
import { ShieldCheck, User, UsersRound } from "lucide-react"

import { cn } from "@/lib/utils"

import type { AccessLevel } from "../types"

const STYLES: Record<AccessLevel, string> = {
  super_admin: "border-(--radar-red)/30 bg-(--radar-red)/10 text-(--radar-red)",
  department_head:
    "border-(--radar-blue)/30 bg-(--radar-blue)/10 text-(--radar-blue) dark:text-sky-300",
  user: "border-border bg-muted text-muted-foreground",
}

const ICONS = {
  super_admin: ShieldCheck,
  department_head: UsersRound,
  user: User,
} satisfies Record<AccessLevel, unknown>

type AccessLevelBadgeProps = {
  level: AccessLevel
  className?: string
}

export function AccessLevelBadge({ level, className }: AccessLevelBadgeProps) {
  const t = useTranslations("access.levels")
  const Icon = ICONS[level]

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-semibold whitespace-nowrap",
        STYLES[level],
        className
      )}
    >
      <Icon className="size-3.5" aria-hidden />
      {t(`${level}.name`)}
    </span>
  )
}
