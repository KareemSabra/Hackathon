"use client"

import { useFormatter, useTranslations } from "next-intl"

import { Skeleton } from "@/components/ui/skeleton"

import { useRequestHistory } from "../hooks/use-request"

import { StatusBadge } from "./request-badges"

export function StatusTimeline({
  token,
  requestId,
}: {
  token: string | null
  requestId: string
}) {
  const t = useTranslations("requests.details")
  const format = useFormatter()
  const { history, isLoading } = useRequestHistory(token, requestId)

  if (isLoading) return <Skeleton className="h-16 w-full" />

  if (!history || history.length === 0) {
    return <p className="text-sm text-muted-foreground">{t("historyEmpty")}</p>
  }

  return (
    <ol className="flex flex-col gap-5 border-s-2 border-border ps-5">
      {history.map((entry) => (
        <li key={entry.id} className="relative flex flex-col gap-1">
          <span className="absolute -start-[1.6rem] top-1.5 size-2.5 rounded-full bg-(--radar-red) ring-4 ring-(--radar-card)" />
          <div className="flex flex-wrap items-center gap-1.5">
            {entry.from_status ? (
              <>
                <StatusBadge status={entry.from_status} />
                <span aria-hidden className="text-muted-foreground rtl:-scale-x-100">
                  →
                </span>
              </>
            ) : null}
            <StatusBadge status={entry.to_status} />
          </div>
          <p className="text-xs font-medium text-muted-foreground">
            {entry.changed_by ? `${t("historyBy", { name: entry.changed_by.full_name })} · ` : ""}
            {format.dateTime(new Date(entry.created_at), {
              dateStyle: "medium",
              timeStyle: "short",
            })}
          </p>
          {entry.reason ? (
            <p className="text-sm break-words whitespace-pre-wrap">{entry.reason}</p>
          ) : null}
        </li>
      ))}
    </ol>
  )
}
