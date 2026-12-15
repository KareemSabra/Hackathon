"use client"

import type { ReactNode } from "react"
import { useTranslations } from "next-intl"

import { surfaceClassName } from "@/lib/radar-styles"
import { cn } from "@/lib/utils"

/**
 * Soft Denamo Radar series colors. CSS variables (globals.css, `--radar-viz-*`) so dark mode
 * swaps in its own validated steps; the eight hues are in a CVD-checked order.
 */
const viz = {
  blue: "var(--radar-viz-blue)",
  orange: "var(--radar-viz-orange)",
  teal: "var(--radar-viz-teal)",
  yellow: "var(--radar-viz-yellow)",
  pink: "var(--radar-viz-pink)",
  green: "var(--radar-viz-green)",
  violet: "var(--radar-viz-violet)",
  red: "var(--radar-viz-red)",
  blueSoft: "var(--radar-viz-blue-soft)",
  greenSoft: "var(--radar-viz-green-soft)",
  slate: "var(--radar-viz-slate)",
  gray: "var(--radar-viz-gray)",
} as const

export const chartColors = {
  defect: viz.red,
  feature: viz.blue,
  completed: viz.green,
  neutral: viz.gray,
  grid: "var(--radar-chart-grid)",
  text: "var(--radar-chart-text)",
  /** 2px gap between touching fills (stacked segments, donut slices). */
  gap: "var(--radar-card)",
} as const

/** One color per request status (warm = waiting on people, blue = in delivery, green = shipped). */
export const statusColors: Record<string, string> = {
  pending_hod_approval: viz.yellow,
  hod_rejection: viz.red,
  pending_tech_review: viz.orange,
  under_assessment: viz.blueSoft,
  planned: viz.violet,
  in_progress: viz.blue,
  testing: viz.pink,
  pending_uat: viz.teal,
  ready_for_release: viz.greenSoft,
  released: viz.green,
  closed: viz.slate,
  declined_deferred: viz.gray,
  // Shown instead of the technology statuses to people outside technology
  with_tech_team: viz.blue,
}

export const impactColors: Record<string, string> = {
  critical: viz.red,
  high: viz.orange,
  medium: viz.yellow,
  low: viz.green,
}

/** Open-request age: green while fresh, red once it is getting old. */
export const agingColors: Record<string, string> = {
  week: viz.green,
  two_weeks: viz.yellow,
  month: viz.orange,
  older: viz.red,
}

export const workaroundColors: Record<string, string> = {
  yes: viz.green,
  no: viz.red,
  not_sure: viz.gray,
}

/** Fixed-order palette for charts without a natural color per item (never cycled past 8). */
export const palette = [
  viz.blue,
  viz.orange,
  viz.teal,
  viz.yellow,
  viz.pink,
  viz.green,
  viz.violet,
  viz.red,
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
