"use client"

import { useLocale } from "next-intl"
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"

import type { AnalyticsBucket, TrendPoint } from "../types"

import { axisTick, chartColors, tooltipStyle } from "./chart-parts"

type TrendChartProps = {
  data: TrendPoint[]
  bucket: AnalyticsBucket
  defectsLabel: string
  featuresLabel: string
  completedLabel: string
}

/** Requests submitted over time (defects and features stacked) with the finished ones as a line. */
export function TrendChart({
  data,
  bucket,
  defectsLabel,
  featuresLabel,
  completedLabel,
}: TrendChartProps) {
  const locale = useLocale()

  const format = (date: string, long = false) =>
    new Intl.DateTimeFormat(
      locale,
      bucket === "month"
        ? { month: "short", year: long ? "numeric" : "2-digit", timeZone: "UTC" }
        : { month: "short", day: "numeric", timeZone: "UTC" }
    ).format(new Date(`${date}T00:00:00Z`))

  return (
    <div className="h-72 w-full" dir="ltr">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -16 }}>
          <defs>
            <linearGradient id="trend-defects" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#c63627" stopOpacity={0.55} />
              <stop offset="100%" stopColor="#c63627" stopOpacity={0.05} />
            </linearGradient>
            <linearGradient id="trend-features" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#5b64d6" stopOpacity={0.55} />
              <stop offset="100%" stopColor="#5b64d6" stopOpacity={0.05} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} stroke={chartColors.grid} />
          <XAxis
            dataKey="date"
            tick={axisTick}
            tickLine={false}
            axisLine={false}
            tickFormatter={(value: string) => format(value)}
            minTickGap={24}
          />
          <YAxis
            allowDecimals={false}
            tick={axisTick}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip
            {...tooltipStyle}
            labelFormatter={(value) => format(String(value), true)}
          />
          <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
          <Area
            type="monotone"
            dataKey="defects"
            name={defectsLabel}
            stackId="submitted"
            stroke="#c63627"
            strokeWidth={2}
            fill="url(#trend-defects)"
            isAnimationActive={false}
          />
          <Area
            type="monotone"
            dataKey="features"
            name={featuresLabel}
            stackId="submitted"
            stroke="#5b64d6"
            strokeWidth={2}
            fill="url(#trend-features)"
            isAnimationActive={false}
          />
          <Line
            type="monotone"
            dataKey="completed"
            name={completedLabel}
            stroke={chartColors.completed}
            strokeWidth={2.5}
            dot={data.length <= 14 ? { r: 3, fill: chartColors.completed } : false}
            activeDot={{ r: 4 }}
            isAnimationActive={false}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  )
}
