"use client"

import type { ReactNode } from "react"
import { useTranslations } from "next-intl"

import { surfaceClassName } from "@/lib/radar-styles"
import { cn } from "@/lib/utils"

/** Series colors. CSS variables so dark mode can swap the blues (see globals.css). */
export const chartColors = {
  defect: "#c63627",
  feature: "var(--radar-chart-blue)",
  completed: "#2f8f5b",
  soft: "var(--radar-chart-blue-soft)",
  grid: "var(--radar-chart-grid)",
  text: "var(--radar-chart-text)",
} as const

/** One color per request status (warm = waiting on people, blue = in delivery, green = shipped). */
export const statusColors: Record<string, string> = {
  pending_hod_approval: "#e5b93c",
  hod_rejection: "#a92b1e",
  pending_tech_review: "#e07a2f",
  under_assessment: "#8d94e8",
  planned: "#5b64d6",
  in_progress: "#3640c4",
  testing: "#8a5cc2",
  pending_uat: "#2b9fb5",
  ready_for_release: "#5fb37c",
  released: "#2f8f5b",
  closed: "#6f8f80",
  declined_deferred: "#8d8d92",
  // Shown instead of the technology statuses to people outside technology
  with_tech_team: "#3640c4",
}

export const impactColors: Record<string, string> = {
  critical: "#c63627",
  high: "#e07a2f",
  medium: "#e5b93c",
  low: "#5fb37c",
}

/** Rotating palette for charts without a natural color per item. */
export const palette = [
  "var(--radar-chart-blue)",
  "#c63627",
  "#2f8f5b",
  "#e5b93c",
  "#8a5cc2",
  "#2b9fb5",
  "#e07a2f",
  "#8d8d92",
]

export const axisTick = { fill: chartColors.text, fontSize: 12 }

export const tooltipStyle = {
  contentStyle: {
    background: "var(--radar-card)",
    border: "1px solid var(--border)",
    borderRadius: 12,
    color: "var(--foreground)",
    fontSize: 12,
    boxShadow: "0 8px 24px -12px rgb(17 22 117 / 25%)",
  },
  labelStyle: { color: "var(--foreground)", fontWeight: 700 },
  itemStyle: { color: "var(--foreground)" },
  cursor: { fill: "var(--radar-chip)", opacity: 0.5 },
} as const

type ChartCardProps = {
  title: string
  description?: string
  className?: string
  /** Shown instead of the children when there is nothing to plot. */
  isEmpty?: boolean
  children: ReactNode
}

export function ChartCard({
  title,
  description,
  className,
  isEmpty,
  children,
}: ChartCardProps) {
  const t = useTranslations("analytics")

  return (
    <section className={cn(surfaceClassName, "flex min-w-0 flex-col gap-4 p-5", className)}>
      <header className="flex flex-col gap-0.5">
        <h3 className="flex items-center gap-2.5 text-base leading-tight font-extrabold text-(--radar-heading) before:h-4 before:w-1 before:rounded-full before:bg-(--radar-red)">
          {title}
        </h3>
        {description ? (
          <p className="text-[13px] text-muted-foreground">{description}</p>
        ) : null}
      </header>

      {isEmpty ? (
        <div className="flex min-h-40 flex-1 items-center justify-center rounded-xl border border-dashed border-border text-sm text-muted-foreground">
          {t("empty")}
        </div>
      ) : (
        children
      )}
    </section>
  )
}

/** Color dot + label + value rows, used as the legend of the donut charts. */
export function LegendList({
  items,
}: {
  items: { id: string; label: string; total: number; color: string }[]
}) {
  const sum = items.reduce((acc, item) => acc + item.total, 0)

  return (
    <ul className="flex flex-col gap-2 text-sm">
      {items.map((item) => (
        <li key={item.id} className="flex items-center gap-2.5">
          <span
            aria-hidden
            className="size-2.5 shrink-0 rounded-full"
            style={{ background: item.color }}
          />
          <span className="min-w-0 flex-1 truncate">{item.label}</span>
          <span className="font-bold tabular-nums">{item.total}</span>
          <span className="w-10 text-end text-xs text-muted-foreground tabular-nums">
            {sum > 0 ? Math.round((item.total / sum) * 100) : 0}%
          </span>
        </li>
      ))}
    </ul>
  )
}
