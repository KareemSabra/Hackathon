"use client"

import { useFormatter, useLocale, useTranslations } from "next-intl"

import { cn } from "@/lib/utils"

import { formatBusinessDuration } from "../lib/format-duration"
import { SLA_STAGES, type SlaClock } from "../types"

import { SLA_BAR_STYLES, SlaStatusBadge } from "./sla-badge"

type SlaProgressProps = {
  clocks: SlaClock[]
  timeZone: string | null
  /** Length of a business day in minutes. */
  dayMinutes: number | null
}

/** Every response time of a request: how far along it is, what is left, and the earlier attempts. The section title is the caller's. */
export function SlaProgress({ clocks, timeZone, dayMinutes }: SlaProgressProps) {
  const t = useTranslations("sla.progress")

  const ordered = [...clocks].sort((a, b) => {
    const stage = SLA_STAGES.indexOf(a.stage.id) - SLA_STAGES.indexOf(b.stage.id)

    // Newest attempt first inside a stage
    return stage === 0 ? b.attempt - a.attempt : stage
  })

  return (
    <div className="flex flex-col gap-3">
      {timeZone ? (
        <p className="text-xs text-muted-foreground">
          {t("description", { timeZone })}
        </p>
      ) : null}

      {ordered.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t("empty")}</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {ordered.map((clock) => (
            <ClockRow
              key={clock.id}
              clock={clock}
              timeZone={timeZone}
              dayMinutes={dayMinutes}
              showAttempt={clocks.filter((c) => c.stage.id === clock.stage.id).length > 1}
            />
          ))}
        </ul>
      )}
    </div>
  )
}

function ClockRow({
  clock,
  timeZone,
  dayMinutes,
  showAttempt,
}: {
  clock: SlaClock
  timeZone: string | null
  dayMinutes: number | null
  showAttempt: boolean
}) {
  const t = useTranslations("sla.progress")
  const locale = useLocale()
  const format = useFormatter()

  const duration = (minutes: number) =>
    formatBusinessDuration(minutes, dayMinutes, locale)
  const date = (value: string) =>
    format.dateTime(new Date(value), {
      dateStyle: "medium",
      timeStyle: "short",
      ...(timeZone ? { timeZone } : {}),
    })

  const percent = Math.min(
    100,
    Math.round((clock.elapsed_minutes / Math.max(1, clock.target_minutes)) * 100)
  )
  const statusId = clock.status?.id ?? "on_track"

  let summary: string

  if (!clock.is_open) {
    summary = t("took", { time: duration(clock.elapsed_minutes) })
  } else if (clock.is_paused) {
    summary = t("paused")
  } else if (clock.remaining_minutes >= 0) {
    summary = t("dueIn", { time: duration(clock.remaining_minutes) })
  } else {
    summary = t("overdue", { time: duration(clock.remaining_minutes) })
  }

  return (
    <li
      className={cn(
        "flex flex-col gap-2 rounded-xl border border-border bg-(--radar-footer) p-3.5",
        !clock.is_open && "opacity-80"
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-bold text-foreground">
            {clock.stage.title}
          </span>
          {showAttempt ? (
            <span className="rounded-md bg-(--radar-chip) px-1.5 py-0.5 text-[11px] font-semibold text-(--radar-chip-foreground)">
              {t("attempt", { number: clock.attempt })}
            </span>
          ) : null}
        </div>
        {clock.status ? <SlaStatusBadge status={clock.status} /> : null}
      </div>

      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        aria-label={t("barLabel", {
          stage: clock.stage.title,
          time: duration(clock.elapsed_minutes),
          target: duration(clock.target_minutes),
        })}
        className="h-2 overflow-hidden rounded-full bg-muted"
      >
        <div
          className={cn("h-full rounded-full", SLA_BAR_STYLES[statusId])}
          style={{ width: `${percent}%` }}
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-xs text-muted-foreground">
        <span
          className={cn(
            "text-[13px] font-bold",
            statusId === "breached" ? "text-red-700 dark:text-red-300" : "text-foreground"
          )}
        >
          {summary}
        </span>
        <span>
          {t("used", { time: duration(clock.elapsed_minutes) })} ·{" "}
          {t("target", { time: duration(clock.target_minutes) })}
        </span>
      </div>

      <p className="text-xs text-muted-foreground">
        {t("started", { date: date(clock.started_at) })} ·{" "}
        {clock.ended_at
          ? t("ended", { date: date(clock.ended_at) })
          : t("due", { date: date(clock.due_at) })}
      </p>
    </li>
  )
}
