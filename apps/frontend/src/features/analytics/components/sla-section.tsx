"use client"

import Link from "next/link"
import { useLocale, useTranslations } from "next-intl"
import {
  AlertTriangleIcon,
  CheckCircle2Icon,
  ClockAlertIcon,
  TimerIcon,
} from "lucide-react"
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"

import { formatBusinessDuration } from "@/features/sla"
import { surfaceClassName } from "@/lib/radar-styles"
import { cn } from "@/lib/utils"

import type { SlaAnalytics } from "../types"

import { HorizontalBars } from "./bar-charts"
import {
  ChartCard,
  axisTick,
  chartColors,
  impactColors,
  tooltipStyle,
} from "./chart-parts"

const breachColor = "var(--radar-viz-red)"

/** Response times (SLA): compliance, target against actual per stage, where the breaches are, and what is overdue now. */
export function SlaSection({ sla }: { sla: SlaAnalytics }) {
  const t = useTranslations("sla.analytics")
  const locale = useLocale()
  const number = new Intl.NumberFormat(locale)

  const breaches = (items: { id: string; label: string; breached: number }[]) =>
    items.map((item) => ({ id: item.id, label: item.label, total: item.breached }))
  const hasBreaches = (items: { breached: number }[]) =>
    items.some((item) => item.breached > 0)

  const departmentItems = breaches(
    sla.by_department.map((item) => ({ ...item, label: item.name }))
  )

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-0.5">
        <h3 className="text-lg leading-tight font-extrabold text-(--radar-heading)">
          {t("title")}
        </h3>
        <p className="text-[13px] text-muted-foreground">{t("description")}</p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Stat
          icon={CheckCircle2Icon}
          tone="green"
          label={t("compliance")}
          value={sla.compliance_rate === null ? "-" : `${number.format(sla.compliance_rate)}%`}
          hint={
            sla.evaluated > 0
              ? t("complianceHint", { met: sla.met, total: sla.evaluated })
              : t("complianceEmpty")
          }
        />
        <Stat
          icon={ClockAlertIcon}
          tone="red"
          label={t("breachedNow")}
          value={number.format(sla.breached_open)}
          hint={t("breachedNowHint")}
        />
        <Stat
          icon={AlertTriangleIcon}
          tone="amber"
          label={t("atRiskNow")}
          value={number.format(sla.at_risk_open)}
          hint={t("atRiskNowHint")}
        />
        <Stat
          icon={TimerIcon}
          tone="blue"
          label={t("running")}
          value={number.format(sla.open)}
          hint={t("runningHint")}
        />
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        <ChartCard
          className="xl:col-span-2"
          title={t("stages.title")}
          description={t("stages.description")}
          isEmpty={sla.stages.every((stage) => stage.evaluated === 0)}
        >
          <StageBars
            stages={sla.stages}
            actualLabel={t("stages.actual")}
            targetLabel={t("stages.target")}
            hint={(rate) => t("stages.compliance", { rate })}
          />
        </ChartCard>

        <ChartCard
          title={t("breachedList.title")}
          description={t("breachedList.description")}
        >
          {sla.breached_now.length === 0 ? (
            <p className="flex min-h-40 items-center justify-center text-sm text-muted-foreground">
              {t("breachedList.empty")}
            </p>
          ) : (
            <ul className="flex flex-col divide-y divide-border">
              {sla.breached_now.map((item) => (
                <li key={item.id}>
                  <Link
                    href={`/requests/${item.request_id}`}
                    className="flex flex-col gap-0.5 rounded-lg py-2.5 outline-none hover:bg-muted/50 focus-visible:ring-2 focus-visible:ring-(--radar-red)/30"
                  >
                    <span className="flex items-center justify-between gap-2">
                      <span
                        dir="ltr"
                        className="text-xs font-bold tracking-[.04em] text-(--radar-chip-foreground)"
                      >
                        {item.code ?? "-"}
                      </span>
                      <span className="text-xs font-bold text-(--radar-red)">
                        {t("breachedList.overdue", {
                          time: formatBusinessDuration(
                            item.overdue_hours * 60,
                            sla.day_minutes,
                            locale
                          ),
                        })}
                      </span>
                    </span>
                    <span className="line-clamp-1 text-sm font-semibold text-foreground">
                      {item.title ?? "-"}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {item.stage.label}
                      {item.department ? ` · ${item.department}` : ""}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </ChartCard>
      </div>

      <ChartCard
        title={t("trend.title")}
        description={t("trend.description")}
        isEmpty={sla.trend.every((point) => point.total === 0)}
      >
        <ComplianceTrend
          data={sla.trend}
          rateLabel={t("trend.rate")}
          locale={locale}
        />
      </ChartCard>

      <div className="grid gap-5 xl:grid-cols-3">
        <ChartCard
          title={t("department.title")}
          description={t("department.description")}
          isEmpty={!hasBreaches(sla.by_department)}
        >
          <HorizontalBars items={departmentItems} color={breachColor} labelWidth={110} />
        </ChartCard>
        <ChartCard
          title={t("module.title")}
          description={t("module.description")}
          isEmpty={!hasBreaches(sla.by_module)}
        >
          <HorizontalBars
            items={breaches(sla.by_module)}
            color={breachColor}
            labelWidth={110}
          />
        </ChartCard>
        <ChartCard
          title={t("impact.title")}
          description={t("impact.description")}
          isEmpty={!hasBreaches(sla.by_impact)}
        >
          <HorizontalBars
            items={breaches(sla.by_impact)}
            colors={impactColors}
            labelWidth={80}
          />
        </ChartCard>
      </div>
    </div>
  )
}

const tones = {
  blue: "bg-(--radar-blue)/10 text-(--radar-heading)",
  red: "bg-(--radar-red)/10 text-(--radar-red)",
  green: "bg-emerald-600/10 text-emerald-700 dark:text-emerald-400",
  amber: "bg-amber-500/15 text-amber-700 dark:text-amber-400",
} as const

function Stat({
  icon: Icon,
  tone,
  label,
  value,
  hint,
}: {
  icon: typeof TimerIcon
  tone: keyof typeof tones
  label: string
  value: string
  hint: string
}) {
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
        <span className="text-xs text-muted-foreground">{hint}</span>
      </div>
    </div>
  )
}

/** Average business time per stage next to its average target (in hours). */
function StageBars({
  stages,
  actualLabel,
  targetLabel,
  hint,
}: {
  stages: SlaAnalytics["stages"]
  actualLabel: string
  targetLabel: string
  hint: (rate: number) => string
}) {
  const data = stages.map((stage) => ({
    ...stage,
    name:
      stage.compliance_rate === null
        ? stage.label
        : `${stage.label} (${hint(stage.compliance_rate)})`,
    avg_hours: stage.avg_hours ?? 0,
    target_hours: stage.target_hours ?? 0,
  }))
  const height = Math.max(data.length * 64 + 40, 180)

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
          <XAxis type="number" tick={axisTick} tickLine={false} axisLine={false} unit="h" />
          <YAxis
            type="category"
            dataKey="name"
            width={170}
            tick={axisTick}
            tickLine={false}
            axisLine={false}
            interval={0}
          />
          <Tooltip {...tooltipStyle} />
          <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
          <Bar
            dataKey="avg_hours"
            name={actualLabel}
            fill={chartColors.feature}
            radius={[0, 4, 4, 0]}
            isAnimationActive={false}
          />
          <Bar
            dataKey="target_hours"
            name={targetLabel}
            fill={chartColors.neutral}
            radius={[0, 4, 4, 0]}
            isAnimationActive={false}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

function ComplianceTrend({
  data,
  rateLabel,
  locale,
}: {
  data: SlaAnalytics["trend"]
  rateLabel: string
  locale: string
}) {
  const format = (date: string) =>
    new Intl.DateTimeFormat(locale, {
      month: "short",
      day: "numeric",
      timeZone: "UTC",
    }).format(new Date(`${date}T00:00:00Z`))

  return (
    <div className="h-64 w-full" dir="ltr">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -8 }}>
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
            domain={[0, 100]}
            tick={axisTick}
            tickLine={false}
            axisLine={false}
            unit="%"
          />
          <Tooltip
            {...tooltipStyle}
            labelFormatter={(value) => format(String(value))}
          />
          <Line
            type="monotone"
            dataKey="compliance_rate"
            name={rateLabel}
            stroke={chartColors.completed}
            strokeWidth={2}
            connectNulls
            dot={data.length <= 14 ? { r: 4 } : false}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
