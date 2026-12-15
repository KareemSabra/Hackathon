"use client"

import { useFormatter, useTranslations } from "next-intl"

import { cn } from "@/lib/utils"

import type { RequestDecision } from "../types"

type DecisionSummaryProps = {
  stage: "hod" | "tech"
  decision: RequestDecision
}

/** "Approved by NAME on DATE" with the reason, for one approval stage. */
export function DecisionSummary({ stage, decision }: DecisionSummaryProps) {
  const t = useTranslations("requests.decision")
  const format = useFormatter()

  return (
    <div className="flex flex-col gap-1">
      <p className="text-xs font-bold tracking-wide text-muted-foreground uppercase">
        {t(`${stage}.summaryTitle`)}
      </p>
      <p
        className={cn(
          "text-sm font-bold",
          decision.outcome === "approved"
            ? "text-(--radar-heading)"
            : "text-destructive"
        )}
      >
        {t(`outcome.${decision.outcome}`)}
        {decision.decided_by
          ? ` · ${t("by", { name: decision.decided_by.full_name })}`
          : ""}
      </p>
      <time
        dateTime={decision.decided_at}
        className="text-xs font-medium text-muted-foreground"
      >
        {format.dateTime(new Date(decision.decided_at), {
          dateStyle: "medium",
          timeStyle: "short",
        })}
      </time>
      {decision.reason ? (
        <p className="text-sm break-words whitespace-pre-wrap">
          {decision.reason}
        </p>
      ) : null}
    </div>
  )
}
