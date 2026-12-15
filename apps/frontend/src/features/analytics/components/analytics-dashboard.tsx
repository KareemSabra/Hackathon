"use client"

import { useState } from "react"
import { useLocale, useTranslations } from "next-intl"
import { RefreshCwIcon } from "lucide-react"

import { InlineAlert } from "@/components/inline-alert"
import { Skeleton } from "@/components/ui/skeleton"
import { useAccessToken } from "@/hooks/use-access-token"
import { useErrorMessage } from "@/hooks/use-error-message"
import { surfaceClassName } from "@/lib/radar-styles"
import { cn } from "@/lib/utils"

import { useAnalytics } from "../hooks/use-analytics"
import type { AnalyticsOverview, AnalyticsRange } from "../types"

import { ActivityFeed } from "./activity-feed"
import {
  DepartmentBars,
  HorizontalBars,
  StackedColumns,
} from "./bar-charts"
import {
  ChartCard,
  chartColors,
  impactColors,
  statusColors,
} from "./chart-parts"
import { DonutChart } from "./donut-chart"
import { KpiGrid } from "./kpi-grid"
import { MyQueue } from "./my-queue"
import { RankedList } from "./ranked-list"
import { TrendChart } from "./trend-chart"

const RANGES: AnalyticsRange[] = ["7d", "30d", "90d", "365d", "all"]

const sum = (items: { total: number }[]) =>
  items.reduce((acc, item) => acc + item.total, 0)

/** Analytics section of the dashboard: numbers and charts for the requests the user can see. */
export function AnalyticsDashboard() {
  const t = useTranslations("analytics")
  const errorMessage = useErrorMessage()
  const token = useAccessToken()
  const [range, setRange] = useState<AnalyticsRange>("30d")
  const { overview, isLoading, error, reload } = useAnalytics(token, range)

  return (
    <section aria-labelledby="analytics-title" className="flex flex-col gap-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-col gap-0.5">
          <h2
            id="analytics-title"
            className="text-2xl leading-tight font-extrabold text-(--radar-heading) ltr:italic"
          >
            {t("title")}
          </h2>
          <p className="text-sm text-muted-foreground">
            {overview ? t(`scope.${overview.scope}`) : t("description")}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div
            role="group"
            aria-label={t("rangeLabel")}
            className="inline-flex rounded-xl border-[1.5px] border-(--radar-field-border) bg-(--radar-card) p-0.5"
          >
            {RANGES.map((value) => (
              <button
                key={value}
                type="button"
                aria-pressed={range === value}
                onClick={() => setRange(value)}
                className={cn(
                  "rounded-[10px] px-3 py-1.5 text-[13px] font-bold transition-colors outline-none focus-visible:ring-4 focus-visible:ring-(--radar-red)/20",
                  range === value
                    ? "bg-(--radar-blue) text-white"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                {t(`ranges.${value}`)}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={reload}
            aria-label={t("refresh")}
            title={t("refresh")}
            disabled={isLoading}
            className="flex size-9 items-center justify-center rounded-xl border-[1.5px] border-(--radar-field-border) bg-(--radar-card) text-(--radar-heading) transition-colors outline-none hover:bg-muted focus-visible:ring-4 focus-visible:ring-(--radar-red)/20 disabled:opacity-50"
          >
            <RefreshCwIcon className={cn("size-4", isLoading && "animate-spin")} />
          </button>
        </div>
      </div>

      {error ? (
        <InlineAlert>
          <span>{errorMessage(error)}</span>{" "}
          <button type="button" className="font-bold underline" onClick={reload}>
            {t("retry")}
          </button>
        </InlineAlert>
      ) : null}

      {overview ? (
        <AnalyticsContent overview={overview} dimmed={isLoading} />
      ) : error ? null : (
        <AnalyticsSkeleton />
      )}
    </section>
  )
}

function AnalyticsContent({
  overview,
  dimmed,
}: {
  overview: AnalyticsOverview
  dimmed: boolean
}) {
  const t = useTranslations("analytics")
  const locale = useLocale()
  const org = overview.organization

  const aging = overview.aging.map((item) => ({
    id: item.id,
    label: t(`charts.aging.${item.id}`),
    total: item.total,
  }))
  const defectRows = overview.defects

  return (
    <div
      className={cn(
        "flex flex-col gap-5 transition-opacity",
        dimmed && "pointer-events-none opacity-60"
      )}
    >
      <MyQueue queue={overview.my_queue} />

      <KpiGrid kpis={overview.kpis} />

      <div className="grid gap-5 xl:grid-cols-3">
        <ChartCard
          className="xl:col-span-2"
          title={t("charts.trend.title")}
          description={t("charts.trend.description")}
          isEmpty={overview.trend.every((point) => point.submitted === 0 && point.completed === 0)}
        >
          <TrendChart
            data={overview.trend}
            bucket={overview.bucket}
            defectsLabel={t("charts.trend.defects")}
            featuresLabel={t("charts.trend.features")}
            completedLabel={t("charts.trend.completed")}
          />
        </ChartCard>

        <ChartCard
          title={t("charts.type.title")}
          description={t("charts.type.description")}
          isEmpty={sum(overview.by_type) === 0}
        >
          <DonutChart
            items={overview.by_type}
            colors={{ defect: chartColors.defect, feature: chartColors.feature }}
            centerLabel={t("charts.requests")}
          />
        </ChartCard>
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        <ChartCard
          className="xl:col-span-2"
          title={t("charts.status.title")}
          description={t("charts.status.description")}
          isEmpty={sum(overview.by_status) === 0}
        >
          <HorizontalBars
            items={overview.by_status}
            colors={statusColors}
            labelWidth={150}
          />
        </ChartCard>

        <div className="flex flex-col gap-5">
          <ChartCard
            title={t("charts.impact.title")}
            description={t("charts.impact.description")}
            isEmpty={sum(overview.by_impact) === 0}
          >
            <DonutChart
              items={overview.by_impact.map((item) => ({
                ...item,
                // "Critical - operations blocked" is too long for a legend row
                label: item.label.split(" - ")[0] ?? item.label,
              }))}
              colors={impactColors}
              centerLabel={t("charts.requests")}
            />
          </ChartCard>
        </div>
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        <ChartCard
          className="xl:col-span-2"
          title={t("charts.module.title")}
          description={t("charts.module.description")}
          isEmpty={overview.by_module.length === 0}
        >
          <StackedColumns
            data={overview.by_module}
            defectsLabel={t("charts.trend.defects")}
            featuresLabel={t("charts.trend.features")}
          />
        </ChartCard>

        <ChartCard
          title={t("charts.aging.title")}
          description={t("charts.aging.description")}
          isEmpty={sum(aging) === 0}
        >
          <HorizontalBars
            items={aging}
            colors={{
              week: "#5fb37c",
              two_weeks: "#e5b93c",
              month: "#e07a2f",
              older: "#c63627",
            }}
            labelWidth={110}
          />
        </ChartCard>
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        <ChartCard
          className="xl:col-span-2"
          title={t("charts.department.title")}
          description={t("charts.department.description")}
          isEmpty={overview.by_department.length === 0}
        >
          <DepartmentBars
            data={overview.by_department}
            totalLabel={t("charts.department.total")}
            completedLabel={t("charts.department.completed")}
          />
        </ChartCard>

        <ChartCard
          title={t("charts.requesters.title")}
          description={t("charts.requesters.description")}
          isEmpty={overview.top_requesters.length === 0}
        >
          <RankedList items={overview.top_requesters} />
        </ChartCard>
      </div>

      <div className="flex flex-col gap-3">
        <h3 className="text-lg leading-tight font-extrabold text-(--radar-heading)">
          {t("charts.defects.title")}
        </h3>
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          <ChartCard
            title={t("charts.defects.frequency")}
            isEmpty={sum(defectRows.frequency) === 0}
          >
            <DonutChart items={defectRows.frequency} />
          </ChartCard>
          <ChartCard
            title={t("charts.defects.scope")}
            isEmpty={sum(defectRows.scope) === 0}
          >
            <DonutChart items={defectRows.scope} />
          </ChartCard>
          <ChartCard
            title={t("charts.defects.workaround")}
            isEmpty={sum(defectRows.workaround) === 0}
          >
            <DonutChart
              items={defectRows.workaround}
              colors={{ yes: "#2f8f5b", no: "#c63627", not_sure: "#8d8d92" }}
            />
          </ChartCard>
          <ChartCard
            title={t("charts.defects.browser")}
            isEmpty={sum(defectRows.browser) === 0}
          >
            <HorizontalBars items={defectRows.browser} labelWidth={72} />
          </ChartCard>
        </div>
      </div>

      <ChartCard
        title={t("activity.title")}
        description={t("activity.description")}
        isEmpty={overview.recent_activity.length === 0}
      >
        <ActivityFeed items={overview.recent_activity} />
      </ChartCard>

      {org ? (
        <div className="flex flex-col gap-3">
          <h3 className="text-lg leading-tight font-extrabold text-(--radar-heading)">
            {t("organization.title")}
          </h3>
          <div className="grid gap-5 xl:grid-cols-3">
            <dl className="grid grid-cols-2 gap-3 xl:col-span-1 xl:grid-cols-2">
              {[
                { label: t("organization.users"), value: org.users_total },
                { label: t("organization.active"), value: org.users_active },
                { label: t("organization.verified"), value: org.users_verified },
                { label: t("organization.joined"), value: org.users_joined },
                { label: t("organization.departments"), value: org.departments_total },
              ].map((item) => (
                <div
                  key={item.label}
                  className={cn(surfaceClassName, "flex flex-col-reverse gap-0.5 p-4")}
                >
                  <dt className="text-[13px] font-semibold text-muted-foreground">
                    {item.label}
                  </dt>
                  <dd className="text-[28px] leading-[1.1] font-extrabold text-(--radar-heading) tabular-nums">
                    {new Intl.NumberFormat(locale).format(item.value)}
                  </dd>
                </div>
              ))}
            </dl>
            <ChartCard
              className="xl:col-span-2"
              title={t("organization.byDepartment")}
              isEmpty={org.users_by_department.length === 0}
            >
              <HorizontalBars
                items={org.users_by_department.map((item) => ({
                  id: item.id,
                  label: item.name,
                  total: item.total,
                }))}
                color={chartColors.feature}
                labelWidth={150}
              />
            </ChartCard>
          </div>
        </div>
      ) : null}
    </div>
  )
}

function AnalyticsSkeleton() {
  return (
    <div className="flex flex-col gap-5" role="status" aria-hidden>
      <Skeleton className="h-36 rounded-2xl" />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }, (_, index) => (
          <Skeleton key={index} className="h-24 rounded-2xl" />
        ))}
      </div>
      <div className="grid gap-5 xl:grid-cols-3">
        <Skeleton className="h-96 rounded-2xl xl:col-span-2" />
        <Skeleton className="h-96 rounded-2xl" />
      </div>
    </div>
  )
}
