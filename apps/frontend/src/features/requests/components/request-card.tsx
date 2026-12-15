"use client"

import { useFormatter, useTranslations } from "next-intl"

import { cn } from "@/lib/utils"

import type { RequestBrief } from "../types"

import { ExpeditedBadge, ImpactBadge, TypeBadge } from "./request-badges"

type RequestCardProps = {
  request: RequestBrief
  onOpen: (request: RequestBrief) => void
  active?: boolean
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
        "flex w-full flex-col gap-2 rounded-xl border bg-card p-3 text-start text-card-foreground shadow-xs transition-colors outline-none hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50",
        active && "ring-2 ring-primary"
      )}
    >
      <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
        <span dir="ltr" className="font-mono font-medium">
          {request.code ?? "-"}
        </span>
        <time dateTime={date}>
          {format.dateTime(new Date(date), { dateStyle: "medium" })}
        </time>
      </div>
      <p className="line-clamp-2 text-sm font-medium">
        {request.title ?? t("untitledDraft")}
      </p>
      <div className="flex flex-wrap items-center gap-1.5">
        <TypeBadge type={request.type} />
        {request.business_impact ? (
          <ImpactBadge impact={request.business_impact} />
        ) : null}
        {request.is_expedited ? <ExpeditedBadge label={t("expedited")} /> : null}
      </div>
      {request.requester ? (
        <p className="truncate text-xs text-muted-foreground">
          {t("by", { name: request.requester.full_name })}
          {request.department ? ` · ${request.department.name}` : ""}
        </p>
      ) : null}
    </button>
  )
}
