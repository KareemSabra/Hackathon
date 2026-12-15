"use client"

import type { ReactNode } from "react"
import { useLocale, useTranslations } from "next-intl"
import {
  ArrowDownRightIcon,
  ArrowUpRightIcon,
  CheckCircle2Icon,
  ClipboardListIcon,
  ClockIcon,
  FlameIcon,
  GaugeIcon,
  MessageSquareIcon,
  TimerIcon,
  XCircleIcon,
  ZapIcon,
  type LucideIcon,
} from "lucide-react"

import { surfaceClassName } from "@/lib/radar-styles"
import { cn } from "@/lib/utils"

import type { AnalyticsOverview } from "../types"

type KpiProps = {
  icon: LucideIcon
  label: string
  value: ReactNode
  hint?: ReactNode
  /** Tints the icon chip. */
  tone?: "blue" | "red" | "green" | "amber" | "gray"
}

const tones = {
  blue: "bg-(--radar-blue)/10 text-(--radar-heading)",
  red: "bg-(--radar-red)/10 text-(--radar-red)",
  green: "bg-emerald-600/10 text-emerald-700 dark:text-emerald-400",
  amber: "bg-amber-500/15 text-amber-700 dark:text-amber-400",
  gray: "bg-muted text-muted-foreground",
} as const

function Kpi({ icon: Icon, label, value, hint, tone = "blue" }: KpiProps) {
  return (
    <div className={cn(surfaceClassName, "flex items-start gap-3.5 p-4")}>
      <span
        aria-hidden
        className={cn("flex size-10 shrink-0 items-center justify-center rounded-xl", tones[tone])}
      >
        <Icon className="size-5" />
      </span>
      <div className="flex min-w-0 flex-col gap-0.5">
        <span className="truncate text-[13px] font-semibold text-muted-foreground">
          {label}
        </span>
        <span className="text-[28px] leading-[1.1] font-extrabold text-(--radar-heading) tabular-nums">
          {value}
        </span>
        {hint ? <span className="text-xs text-muted-foreground">{hint}</span> : null}
      </div>
    </div>
  )
}

/** The headline numbers of the selected period. */
export function KpiGrid({ kpis }: { kpis: AnalyticsOverview["kpis"] }) {
  const t = useTranslations("analytics.kpis")
  const locale = useLocale()
  const number = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 })

  const delta =
    kpis.previous_total > 0
      ? Math.round(((kpis.total - kpis.previous_total) / kpis.previous_total) * 100)
      : null

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      <Kpi
        icon={ClipboardListIcon}
        label={t("total")}
        value={number.format(kpis.total)}
        hint={
          delta === null ? (
            t("noComparison")
          ) : (
            <span
              className={cn(
                "inline-flex items-center gap-1 font-semibold",
                delta >= 0
                  ? "text-emerald-700 dark:text-emerald-400"
                  : "text-(--radar-red)"
              )}
            >
              {delta >= 0 ? (
                <ArrowUpRightIcon className="size-3.5" />
              ) : (
                <ArrowDownRightIcon className="size-3.5" />
              )}
              {t("vsPrevious", { delta: `${delta > 0 ? "+" : ""}${delta}%` })}
            </span>
          )
        }
      />
      <Kpi
        icon={ClockIcon}
        tone="amber"
        label={t("open")}
        value={number.format(kpis.open)}
        hint={t("openHint")}
      />
      <Kpi
        icon={CheckCircle2Icon}
        tone="green"
        label={t("completed")}
        value={number.format(kpis.completed)}
        hint={t("completionRate", { rate: kpis.completion_rate })}
      />
      <Kpi
        icon={XCircleIcon}
        tone="gray"
        label={t("declined")}
        value={number.format(kpis.declined)}
        hint={t("declinedHint")}
      />
      <Kpi
        icon={FlameIcon}
        tone="red"
        label={t("critical")}
        value={number.format(kpis.critical_open)}
        hint={t("criticalHint")}
      />
      <Kpi
        icon={ZapIcon}
        tone="red"
        label={t("expedited")}
        value={number.format(kpis.expedited)}
        hint={t("expeditedHint")}
      />
      <Kpi
        icon={TimerIcon}
        label={t("avgResolution")}
        value={
          kpis.avg_resolution_days === null
            ? "-"
            : t("days", { value: number.format(kpis.avg_resolution_days) })
        }
        hint={t("avgResolutionHint")}
      />
      <Kpi
        icon={GaugeIcon}
        label={t("avgApproval")}
        value={
          kpis.avg_approval_hours === null
            ? "-"
            : t("hours", { value: number.format(kpis.avg_approval_hours) })
        }
        hint={t("avgApprovalHint")}
      />
      <Kpi
        icon={MessageSquareIcon}
        label={t("comments")}
        value={number.format(kpis.comments)}
        hint={t("commentsHint")}
      />
    </div>
  )
}
