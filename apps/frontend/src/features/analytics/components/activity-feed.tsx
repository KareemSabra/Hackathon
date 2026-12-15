"use client"

import Link from "next/link"
import { useLocale, useTranslations } from "next-intl"
import {
  ArrowRightIcon,
  BanIcon,
  CheckCircle2Icon,
  ClipboardCheckIcon,
  ClockIcon,
  FlaskConicalIcon,
  HammerIcon,
  HistoryIcon,
  RocketIcon,
  SearchIcon,
  SendIcon,
  XCircleIcon,
  type LucideIcon,
} from "lucide-react"

import type { AnalyticsOverview } from "../types"

import { chartColors, statusColors } from "./chart-parts"

type ActivityItem = AnalyticsOverview["recent_activity"][number]

/** One icon per kind of step, so the feed can be scanned without reading the labels. */
const statusIcons: Record<string, LucideIcon> = {
  pending_hod_approval: ClockIcon,
  hod_rejection: XCircleIcon,
  pending_tech_review: SearchIcon,
  under_assessment: SearchIcon,
  planned: ClipboardCheckIcon,
  in_progress: HammerIcon,
  testing: FlaskConicalIcon,
  pending_uat: FlaskConicalIcon,
  ready_for_release: RocketIcon,
  released: RocketIcon,
  closed: CheckCircle2Icon,
  declined_deferred: BanIcon,
}

function relativeTime(value: string, locale: string) {
  const seconds = Math.round((new Date(value).getTime() - Date.now()) / 1000)
  const formatter = new Intl.RelativeTimeFormat(locale, { numeric: "auto" })
  const units: [Intl.RelativeTimeFormatUnit, number][] = [
    ["year", 31_536_000],
    ["month", 2_592_000],
    ["week", 604_800],
    ["day", 86_400],
    ["hour", 3_600],
    ["minute", 60],
  ]

  for (const [unit, size] of units) {
    if (Math.abs(seconds) >= size) return formatter.format(Math.round(seconds / size), unit)
  }

  return formatter.format(0, "second")
}

function fullDate(value: string, locale: string) {
  return new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value))
}

function StatusPill({ status, muted }: { status: { id: string; label: string }; muted?: boolean }) {
  const color = statusColors[status.id] ?? chartColors.neutral

  return (
    <span
      className={
        muted
          ? "inline-flex items-center gap-1.5 rounded-full border border-border px-2 py-0.5 text-muted-foreground"
          : "inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 font-bold text-foreground"
      }
      style={
        muted ? undefined : { background: `color-mix(in srgb, ${color} 22%, transparent)` }
      }
    >
      <span aria-hidden className="size-1.5 rounded-full" style={{ background: color }} />
      {status.label}
    </span>
  )
}

/** The latest status changes on the requests the user can see, as a timeline. */
export function ActivityFeed({ items }: { items: ActivityItem[] }) {
  const t = useTranslations("analytics.activity")
  const locale = useLocale()

  if (items.length === 0) {
    return (
      <div className="flex min-h-40 flex-1 flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border px-6 py-8 text-center">
        <span className="flex size-11 items-center justify-center rounded-full bg-(--radar-chip) text-(--radar-heading)">
          <HistoryIcon aria-hidden className="size-5" />
        </span>
        <p className="text-sm font-bold text-(--radar-heading)">{t("emptyTitle")}</p>
        <p className="max-w-xs text-[13px] text-muted-foreground">{t("emptyDescription")}</p>
      </div>
    )
  }

  return (
    <ol className="flex flex-col">
      {items.map((item, index) => {
        const isSubmission = item.from_status === null
        const Icon = isSubmission ? SendIcon : (statusIcons[item.to_status.id] ?? HistoryIcon)
        const color = statusColors[item.to_status.id] ?? chartColors.neutral
        const isLast = index === items.length - 1

        return (
          <li key={item.id} className="relative flex gap-3.5">
            {/* Timeline rail */}
            {!isLast ? (
              <span
                aria-hidden
                className="absolute top-10 bottom-0 start-[17px] w-px bg-border"
              />
            ) : null}
            <span
              aria-hidden
              className="relative z-10 mt-1 flex size-9 shrink-0 items-center justify-center rounded-full ring-4 ring-(--radar-card)"
              style={{
                background: `color-mix(in srgb, ${color} 22%, var(--radar-card))`,
                color: "var(--radar-heading)",
              }}
            >
              <Icon className="size-4" />
            </span>

            <Link
              href={`/requests/${item.request_id}`}
              className="group -mx-2 mb-1.5 flex min-w-0 flex-1 flex-col gap-1.5 rounded-xl px-2 py-1.5 outline-none hover:bg-muted/60 focus-visible:ring-4 focus-visible:ring-(--radar-red)/20"
            >
              <div className="flex items-baseline justify-between gap-3">
                <p className="min-w-0 text-[13px] text-muted-foreground">
                  {t.rich(isSubmission ? "submitted" : "changed", {
                    name: item.changed_by,
                    actor: (chunks) => (
                      <span className="font-bold text-foreground">{chunks}</span>
                    ),
                  })}
                </p>
                <time
                  dateTime={item.at}
                  title={fullDate(item.at, locale)}
                  className="shrink-0 text-xs text-muted-foreground tabular-nums"
                >
                  {relativeTime(item.at, locale)}
                </time>
              </div>

              <p className="flex min-w-0 items-center gap-2 text-sm">
                <span
                  dir="ltr"
                  className="shrink-0 rounded-md bg-(--radar-chip) px-1.5 py-0.5 text-xs font-bold text-(--radar-chip-foreground)"
                >
                  {item.code ?? t("draft")}
                </span>
                <span className="truncate font-semibold text-foreground group-hover:underline">
                  {item.title || t("untitled")}
                </span>
              </p>

              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                {item.from_status ? (
                  <>
                    <StatusPill status={item.from_status} muted />
                    <ArrowRightIcon
                      aria-hidden
                      className="size-3 text-muted-foreground rtl:rotate-180"
                    />
                  </>
                ) : null}
                <StatusPill status={item.to_status} />
              </div>
            </Link>
          </li>
        )
      })}
    </ol>
  )
}
