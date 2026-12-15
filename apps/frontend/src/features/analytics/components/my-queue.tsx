"use client"

import Link from "next/link"
import { useTranslations } from "next-intl"

import { surfaceClassName } from "@/lib/radar-styles"
import { cn } from "@/lib/utils"

import type { AnalyticsOverview } from "../types"

/** What the signed-in user personally has to do or follow. Always about *their* requests, whatever the range. */
export function MyQueue({ queue }: { queue: AnalyticsOverview["my_queue"] }) {
  const t = useTranslations("analytics.queue")

  const items = [
    { id: "approval", label: t("awaitingApproval"), value: queue.awaiting_my_approval, urgent: true },
    { id: "uat", label: t("awaitingUat"), value: queue.awaiting_my_uat, urgent: true },
    { id: "open", label: t("myOpen"), value: queue.my_open, urgent: false },
    { id: "total", label: t("myTotal"), value: queue.my_total, urgent: false },
    { id: "drafts", label: t("drafts"), value: queue.drafts, urgent: false },
  ]

  return (
    <section
      aria-label={t("title")}
      className={cn(surfaceClassName, "flex flex-col gap-3 p-5")}
    >
      <div className="flex items-center justify-between gap-3">
        <h3 className="flex items-center gap-2.5 text-base leading-tight font-extrabold text-(--radar-heading) before:h-4 before:w-1 before:rounded-full before:bg-(--radar-red)">
          {t("title")}
        </h3>
        <Link
          href="/requests"
          className="text-[13px] font-bold text-(--radar-heading) underline-offset-3 hover:underline"
        >
          {t("openBoard")}
        </Link>
      </div>
      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {items.map((item) => (
          <div
            key={item.id}
            className={cn(
              "flex flex-col-reverse gap-0.5 rounded-xl border border-border bg-(--radar-footer) px-4 py-3",
              item.urgent && item.value > 0 && "border-(--radar-red)/40 bg-(--radar-red)/5"
            )}
          >
            <dt className="text-[13px] text-muted-foreground">{item.label}</dt>
            <dd
              className={cn(
                "text-2xl font-extrabold text-(--radar-heading) tabular-nums",
                item.urgent && item.value > 0 && "text-(--radar-red)"
              )}
            >
              {item.value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
