"use client"

import Link from "next/link"
import { useTranslations } from "next-intl"

import { surfaceClassName } from "@/lib/radar-styles"
import { cn } from "@/lib/utils"

import type { AnalyticsOverview } from "../types"

/** What the signed-in user personally has to do or follow. Always about *their* requests, whatever the range. */
export function MyQueue({ queue }: { queue: AnalyticsOverview["my_queue"] }) {
  const t = useTranslations("analytics.queue")
  const tSla = useTranslations("sla.queue")

  const items: {
    id: string
    label: string
    value: number
    urgent: boolean
    href?: string
  }[] = [
    { id: "approval", label: t("awaitingApproval"), value: queue.awaiting_my_approval, urgent: true },
    { id: "uat", label: t("awaitingUat"), value: queue.awaiting_my_uat, urgent: true },
    { id: "open", label: t("myOpen"), value: queue.my_open, urgent: false },
    { id: "total", label: t("myTotal"), value: queue.my_total, urgent: false },
    { id: "drafts", label: t("drafts"), value: queue.drafts, urgent: false },
    {
      id: "sla_at_risk",
      label: tSla("atRisk"),
      value: queue.sla_at_risk,
      urgent: true,
      href: "/requests?sla=at_risk",
    },
    {
      id: "sla_breached",
      label: tSla("breached"),
      value: queue.sla_breached,
      urgent: true,
      href: "/requests?sla=breached",
    },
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
      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {items.map((item) => (
          <div
            key={item.id}
            className={cn(
              "relative flex flex-col-reverse gap-0.5 rounded-xl border border-border bg-(--radar-footer) px-4 py-3",
              item.urgent && item.value > 0 && "border-(--radar-red)/40 bg-(--radar-red)/5"
            )}
          >
            <dt className="text-[13px] text-muted-foreground">
              {item.href ? (
                // Stretched link: the whole tile opens the board filtered to these requests
                <Link
                  href={item.href}
                  className="outline-none after:absolute after:inset-0 after:rounded-xl hover:underline focus-visible:after:ring-2 focus-visible:after:ring-(--radar-red)/40"
                >
                  {item.label}
                </Link>
              ) : (
                item.label
              )}
            </dt>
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
