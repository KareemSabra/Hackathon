"use client"

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts"

import { chartColors, LegendList, palette, tooltipStyle } from "./chart-parts"

type DonutChartProps = {
  items: { id: string; label: string; total: number }[]
  /** Color per item id; falls back to the shared palette. */
  colors?: Record<string, string>
  /** Big number in the hole, usually the sum. */
  centerLabel?: string
}

/** Donut with its legend underneath. Zero-value items are dropped from the ring. */
export function DonutChart({ items, colors, centerLabel }: DonutChartProps) {
  const colored = items.map((item, index) => ({
    ...item,
    color: colors?.[item.id] ?? palette[index % palette.length],
  }))
  const visible = colored.filter((item) => item.total > 0)
  const sum = visible.reduce((acc, item) => acc + item.total, 0)

  return (
    <div className="flex flex-col gap-4">
      <div className="relative mx-auto h-44 w-full max-w-56">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={visible}
              dataKey="total"
              nameKey="label"
              innerRadius="62%"
              outerRadius="100%"
              stroke={chartColors.gap}
              strokeWidth={visible.length > 1 ? 2 : 0}
              isAnimationActive={false}
            >
              {visible.map((item) => (
                <Cell key={item.id} fill={item.color} />
              ))}
            </Pie>
            <Tooltip {...tooltipStyle} />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl leading-none font-extrabold text-(--radar-heading) tabular-nums">
            {sum}
          </span>
          {centerLabel ? (
            <span className="mt-1 text-xs text-muted-foreground">{centerLabel}</span>
          ) : null}
        </div>
      </div>
      <LegendList items={colored} />
    </div>
  )
}
