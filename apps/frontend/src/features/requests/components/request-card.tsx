"use client"

import { useFormatter, useTranslations } from "next-intl"

import { SlaBadge } from "@/features/sla"
import { cn } from "@/lib/utils"

import type { RequestBrief } from "../types"

import { ExpeditedBadge, ImpactBadge, TypeBadge } from "./request-badges"

type RequestCardProps = {
  request: RequestBrief
  onOpen: (request: RequestBrief) => void
  active?: boolean
}

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => Array.from(word)[0])
    .join("")
}

export function RequestCard({ request, onOpen, active }: RequestCardProps) {
  const t = useTranslations("requests.board")
  const format = useFormatter()
  const date = request.submitted_at ?? request.created_at

  return (
    <button
      type="button"
      onClick={() => onOpen(request)}
      className={cn(
        "group/card flex w-full flex-col gap-3 rounded-2xl border border-border bg-(--radar-card) p-4 text-start text-card-foreground shadow-[0_1px_2px_rgb(17_22_117/6%)] transition-all duration-150 outline-none hover:-translate-y-0.5 hover:border-(--radar-blue)/30 hover:shadow-[0_12px_28px_-14px_rgb(17_22_117/35%)] focus-visible:border-(--radar-red) focus-visible:ring-4 focus-visible:ring-(--radar-red)/20 motion-reduce:transition-none motion-reduce:hover:translate-y-0",
        active &&
          "border-(--radar-red) ring-4 ring-(--radar-red)/15 hover:border-(--radar-red)"
      )}
    >
      <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
        <span
          dir="ltr"
          className="rounded-md bg-(--radar-chip) px-2 py-1 text-[11px] leading-none font-bold tracking-[.04em] text-(--radar-chip-foreground)"
        >
          {request.code ?? "-"}
        </span>
        <time dateTime={date} className="font-medium">
          {format.dateTime(new Date(date), { dateStyle: "medium" })}
        </time>
      </div>

      <p className="line-clamp-2 text-[15px] leading-snug font-bold text-foreground">
        {request.title ?? t("untitledDraft")}
      </p>

      <div className="flex flex-wrap items-center gap-1.5">
        <TypeBadge type={request.type} />
        {request.business_impact ? (
          <ImpactBadge impact={request.business_impact} />
        ) : null}
        {request.is_expedited ? <ExpeditedBadge label={t("expedited")} /> : null}
        <SlaBadge sla={request.sla} />
      </div>

      {request.requester ? (
        <div className="flex items-center gap-2.5 border-t border-border pt-3">
          <span
            aria-hidden
            className="flex size-7 shrink-0 items-center justify-center rounded-full bg-(--radar-blue) text-[11px] font-bold text-white dark:bg-(--radar-chip) dark:text-(--radar-chip-foreground)"
          >
            {initials(request.requester.full_name)}
          </span>
          <p className="min-w-0 flex-1 truncate text-xs leading-tight text-muted-foreground">
            <span className="font-semibold text-foreground">
              {request.requester.full_name}
            </span>
            {request.department ? ` · ${request.department.name}` : ""}
          </p>
        </div>
      ) : null}
    </button>
  )
}
