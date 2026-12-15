"use client"

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"

import { axisTick, chartColors, palette, tooltipStyle } from "./chart-parts"

type Item = { id: string; label: string; total: number }

type HorizontalBarsProps = {
  items: Item[]
  colors?: Record<string, string>
  /** One color for every bar when `colors` has no entry. */
  color?: string
  labelWidth?: number
}

/** Ranked horizontal bars: good for categories with longer labels. */
export function HorizontalBars({
  items,
  colors,
  color,
  labelWidth = 130,
}: HorizontalBarsProps) {
  const height = Math.max(items.length * 34 + 16, 120)

  return (
    <div style={{ height }} className="w-full" dir="ltr">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={items}
          layout="vertical"
          margin={{ top: 0, right: 24, bottom: 0, left: 0 }}
          barCategoryGap={6}
        >
          <CartesianGrid horizontal={false} stroke={chartColors.grid} />
          <XAxis type="number" allowDecimals={false} hide />
          <YAxis
            type="category"
            dataKey="label"
            width={labelWidth}
            tick={axisTick}
            tickLine={false}
            axisLine={false}
            interval={0}
          />
          <Tooltip {...tooltipStyle} />
          <Bar
            dataKey="total"
            radius={[0, 4, 4, 0]}
            isAnimationActive={false}
            label={{
              position: "right",
              fill: chartColors.text,
              fontSize: 12,
              fontWeight: 700,
            }}
          >
            {items.map((item, index) => (
              <Cell
                key={item.id}
                fill={colors?.[item.id] ?? color ?? palette[index % palette.length]}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

type StackedBarsProps = {
  data: { id: string; label: string; defects: number; features: number }[]
  defectsLabel: string
  featuresLabel: string
}

/** Vertical columns, each split into defects and feature requests. */
export function StackedColumns({
  data,
  defectsLabel,
  featuresLabel,
}: StackedBarsProps) {
  return (
    <div className="h-72 w-full" dir="ltr">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -16 }}>
          <CartesianGrid vertical={false} stroke={chartColors.grid} />
          <XAxis
            dataKey="label"
            tick={axisTick}
            tickLine={false}
            axisLine={false}
            interval={0}
            height={56}
            tickFormatter={(value: string) =>
              value.length > 14 ? `${value.slice(0, 13)}…` : value
            }
            angle={-20}
            textAnchor="end"
          />
          <YAxis
            allowDecimals={false}
            tick={axisTick}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip {...tooltipStyle} />
          <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
          <Bar
            dataKey="defects"
            name={defectsLabel}
            stackId="type"
            fill={chartColors.defect}
            stroke={chartColors.gap}
            strokeWidth={2}
            maxBarSize={56}
            isAnimationActive={false}
          />
          <Bar
            dataKey="features"
            name={featuresLabel}
            stackId="type"
            fill={chartColors.feature}
            stroke={chartColors.gap}
            strokeWidth={2}
            radius={[4, 4, 0, 0]}
            maxBarSize={56}
            isAnimationActive={false}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

type CompareBarsProps = {
  data: { id: string; name: string; total: number; completed: number }[]
  totalLabel: string
  completedLabel: string
}

/** Per department: how many requests were raised and how many of them shipped. */
export function DepartmentBars({ data, totalLabel, completedLabel }: CompareBarsProps) {
  const height = Math.max(data.length * 46 + 40, 160)

  return (
    <div style={{ height }} className="w-full" dir="ltr">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 0, right: 16, bottom: 0, left: 0 }}
          barGap={2}
        >
          <CartesianGrid horizontal={false} stroke={chartColors.grid} />
          <XAxis type="number" allowDecimals={false} hide />
          <YAxis
            type="category"
            dataKey="name"
            width={120}
            tick={axisTick}
            tickLine={false}
            axisLine={false}
            interval={0}
          />
          <Tooltip {...tooltipStyle} />
          <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
          <Bar
            dataKey="total"
            name={totalLabel}
            fill={chartColors.feature}
            radius={[0, 4, 4, 0]}
            isAnimationActive={false}
          />
          <Bar
            dataKey="completed"
            name={completedLabel}
            fill={chartColors.completed}
            radius={[0, 4, 4, 0]}
            isAnimationActive={false}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
