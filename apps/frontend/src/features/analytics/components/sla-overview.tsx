"use client"

import { useState } from "react"
import { useTranslations } from "next-intl"

import { InlineAlert } from "@/components/inline-alert"
import { Skeleton } from "@/components/ui/skeleton"
import { useAccessToken } from "@/hooks/use-access-token"
import { useErrorMessage } from "@/hooks/use-error-message"
import { cn } from "@/lib/utils"

import { useSlaOverview } from "../hooks/use-sla-overview"
import type { AnalyticsRange } from "../types"

import { SlaSection } from "./sla-section"

const RANGES: AnalyticsRange[] = ["7d", "30d", "90d", "365d", "all"]

/**
 * Response times (SLA) of the requests the user may see, with a time range picker.
 * Super admins get every department, department heads their own departments (decided by the API).
 */
export function SlaOverview() {
  const t = useTranslations("analytics")
  const errorMessage = useErrorMessage()
  const token = useAccessToken()
  const [range, setRange] = useState<AnalyticsRange>("30d")
  const { sla, isLoading, error, reload } = useSlaOverview(token, range)

  return (
    <div className="flex flex-col gap-4">
      <div
        role="group"
        aria-label={t("rangeLabel")}
        className="inline-flex w-fit rounded-xl border-[1.5px] border-(--radar-field-border) bg-(--radar-card) p-0.5"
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

      {error ? (
        <InlineAlert>
          <span>{errorMessage(error)}</span>{" "}
          <button type="button" className="font-bold underline" onClick={reload}>
            {t("retry")}
          </button>
        </InlineAlert>
      ) : null}

      {sla ? (
        <div
          className={cn(
            "transition-opacity",
            isLoading && "pointer-events-none opacity-60"
          )}
        >
          <SlaSection sla={sla} />
        </div>
      ) : error ? null : (
        <div className="flex flex-col gap-3" role="status">
          <Skeleton className="h-24 rounded-2xl" />
          <Skeleton className="h-72 rounded-2xl" />
        </div>
      )}
    </div>
  )
}
