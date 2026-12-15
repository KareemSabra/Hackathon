"use client"

import Link from "next/link"
import { useLocale, useTranslations } from "next-intl"
import { ArrowRightIcon } from "lucide-react"

import type { AnalyticsOverview } from "../types"

import { statusColors } from "./chart-parts"

function relativeTime(value: string, locale: string) {
  const seconds = Math.round((new Date(value).getTime() - Date.now()) / 1000)
  const formatter = new Intl.RelativeTimeFormat(locale, { numeric: "auto" })
  const units: [Intl.RelativeTimeFormatUnit, number][] = [
    ["day", 86_400],
    ["hour", 3_600],
    ["minute", 60],
  ]

  for (const [unit, size] of units) {
    if (Math.abs(seconds) >= size) return formatter.format(Math.round(seconds / size), unit)
  }

  return formatter.format(seconds, "second")
}

/** The latest status changes on the requests the user can see. */
export function ActivityFeed({
  items,
}: {
  items: AnalyticsOverview["recent_activity"]
}) {
  const t = useTranslations("analytics.activity")
  const locale = useLocale()

  return (
    <ul className="flex flex-col divide-y divide-border">
      {items.map((item) => (
        <li key={item.id}>
          <Link
            href={`/requests/${item.request_id}`}
            className="group flex flex-col gap-1.5 py-3 outline-none first:pt-0 last:pb-0 focus-visible:ring-4 focus-visible:ring-(--radar-red)/20"
          >
            <div className="flex items-center justify-between gap-3 text-xs text-muted-foreground">
              <span dir="ltr" className="font-bold text-(--radar-heading)">
                {item.code ?? "-"}
              </span>
              <time dateTime={item.at}>{relativeTime(item.at, locale)}</time>
            </div>
            <p className="truncate text-sm font-semibold group-hover:underline">
              {item.title || t("untitled")}
            </p>
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              {item.from_status ? (
                <>
                  <span className="text-muted-foreground">{item.from_status.label}</span>
                  <ArrowRightIcon
                    aria-hidden
                    className="size-3 text-muted-foreground rtl:rotate-180"
                  />
                </>
              ) : null}
              <span
                className="inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 font-bold"
                style={{
                  background: `color-mix(in srgb, ${statusColors[item.to_status.id] ?? "#8d8d92"} 18%, transparent)`,
                }}
              >
                <span
                  aria-hidden
                  className="size-1.5 rounded-full"
                  style={{ background: statusColors[item.to_status.id] ?? "#8d8d92" }}
                />
                {item.to_status.label}
              </span>
              <span className="text-muted-foreground">· {t("by", { name: item.changed_by })}</span>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  )
}
